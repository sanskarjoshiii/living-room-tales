// Prints bounding-box size/min/max + triangle count for each model file given.
import { NodeIO } from '@gltf-transform/core';
import { getBounds } from '@gltf-transform/functions';
const io = new NodeIO();
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f);
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  const b = getBounds(scene);
  let tris = 0;
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3;
  const r = (a) => a.map((v) => +v.toFixed(2)).join(',');
  const sz = b.max.map((v, i) => v - b.min[i]);
  console.log(f.split(/[\\/]/).pop().padEnd(34), 'size', r(sz).padEnd(16), 'min', r(b.min).padEnd(18), 'tris', tris);
}
