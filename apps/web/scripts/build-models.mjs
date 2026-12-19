/**
 * Builds the three optimized room-kit GLBs in public/models from raw CC0 downloads.
 *
 *   node scripts/build-models.mjs --kaykit <dir> --holiday <dir> --furniture <dir>
 *
 *   --kaykit    KayKit Furniture Bits 1.0  → <dir>/*.gltf (+ .bin + furniturebits_texture.png)
 *   --holiday   Kenney Holiday Kit 2.0     → <dir>/*.glb  ("Models/GLB format")
 *   --furniture Kenney Furniture Kit 2.0   → <dir>/*.glb  ("Models/GLTF format")
 *
 * Each pack becomes ONE glb: every model is a named top-level node, sharing one palette
 * texture (1 download, 1 texture, 1 material → static batching merges it to ~1 draw call).
 * Pipeline per pack: merge → dedup → weld → prune → meshopt compress (lossless floats, so
 * three.js can bake placements into merged geometry without integer-quantization issues).
 * Also writes src/three/room/assets/models.generated.ts (typed model-name unions).
 */
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, mergeDocuments } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../public/models');
const typesOut = resolve(here, '../src/three/room/assets/models.generated.ts');

const PACKS = {
  kaykit: {
    arg: '--kaykit',
    ext: 'gltf',
    models: [
      'couch', 'couch_pillows', 'armchair', 'armchair_pillows', 'table_low', 'table_small',
      'table_medium', 'cabinet_medium_decorated', 'cabinet_small_decorated',
      'shelf_B_large_decorated', 'shelf_B_small_decorated', 'shelf_A_big', 'lamp_standing',
      'lamp_table', 'rug_oval_A', 'rug_oval_B', 'rug_rectangle_A', 'rug_rectangle_B',
      'pillow_A', 'pillow_B', 'book_set', 'book_single', 'chair_stool_wood', 'chair_A_wood',
      'cactus_small_A', 'cactus_medium_A', 'pictureframe_large_A', 'pictureframe_large_B',
      'pictureframe_medium', 'pictureframe_small_A', 'pictureframe_small_B',
      'pictureframe_small_C', 'pictureframe_standing_A', 'pictureframe_standing_B',
    ],
  },
  holiday: {
    arg: '--holiday',
    ext: 'glb',
    models: [
      'tree-decorated', 'tree-decorated-snow', 'tree', 'tree-snow-a', 'tree-snow-b', 'tree-snow-c',
      'train-locomotive', 'train-tender', 'train-wagon', 'train-wagon-short', 'train-wagon-logs',
      'trainset-rail-straight', 'trainset-rail-bend', 'trainset-rail-detailed-straight',
      'trainset-rail-detailed-bend', 'lantern', 'lantern-hanging', 'lights-colored', 'lights-red',
      'lights-green', 'present-a-cube', 'present-a-rectangle', 'present-a-round', 'present-b-cube',
      'present-b-rectangle', 'present-b-round', 'sock-red', 'sock-red-cane', 'sock-green',
      'sock-green-cane', 'wreath-decorated', 'wreath', 'snowflake-a', 'snowflake-b', 'snowflake-c',
      'candy-cane-red', 'candy-cane-green', 'nutcracker', 'sled', 'snow-pile', 'snow-flat',
      'snow-flat-large', 'snowman', 'gingerbread-man', 'gingerbread-woman', 'rocks-large',
      'rocks-medium', 'rocks-small',
    ],
  },
  furniture: {
    arg: '--furniture',
    ext: 'glb',
    models: ['pottedPlant', 'plantSmall1', 'plantSmall2', 'plantSmall3', 'radio', 'books', 'bookcaseClosedWide'],
  },
};

function argOf(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

await mkdir(outDir, { recursive: true });
await mkdir(dirname(typesOut), { recursive: true });
const generated = [];

for (const [packName, pack] of Object.entries(PACKS)) {
  const srcDir = argOf(pack.arg);
  if (!srcDir) {
    console.warn(`skip ${packName}: ${pack.arg} <dir> not given`);
    continue;
  }
  const master = new Document();
  master.createBuffer();
  const masterScene = master.createScene(packName);

  for (const model of pack.models) {
    const src = await io.read(join(srcDir, `${model}.${pack.ext}`));
    const before = new Set(master.getRoot().listScenes());
    mergeDocuments(master, src);
    const added = master.getRoot().listScenes().find((s) => !before.has(s));
    if (!added) throw new Error(`no scene merged for ${model}`);
    const wrapper = master.createNode(model);
    for (const child of added.listChildren()) {
      added.removeChild(child);
      wrapper.addChild(child);
    }
    added.dispose();
    masterScene.addChild(wrapper);
  }
  master.getRoot().setDefaultScene(masterScene);
  // Buffers: merge() brings each source buffer along; collapse into one.
  const [first, ...rest] = master.getRoot().listBuffers();
  for (const acc of master.getRoot().listAccessors()) acc.setBuffer(first);
  for (const b of rest) b.dispose();

  await master.transform(dedup(), weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));

  const file = join(outDir, `${packName}.glb`);
  await io.write(file, master);
  const size = (await stat(file)).size;
  console.log(`${packName}.glb  ${pack.models.length} models  ${(size / 1024).toFixed(0)} KB`);
  generated.push({ packName, models: pack.models });
}

if (generated.length === Object.keys(PACKS).length) {
  const lines = [
    '// AUTO-GENERATED by scripts/build-models.mjs. Do not edit by hand.',
    '',
    ...generated.flatMap(({ packName, models }) => [
      `export const ${packName.toUpperCase()}_MODELS = [`,
      ...models.map((m) => `  '${m}',`),
      '] as const;',
      `export type ${packName[0].toUpperCase()}${packName.slice(1)}Model = (typeof ${packName.toUpperCase()}_MODELS)[number];`,
      '',
    ]),
  ];
  await writeFile(typesOut, lines.join('\n'));
  console.log('wrote', typesOut);
}
