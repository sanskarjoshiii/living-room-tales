import { useEffect, useMemo } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Euler,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { findModel, useKit, type Kit, type KitName, type ModelByKit } from './kit.js';

export interface Placement<K extends KitName = KitName> {
  kit: K;
  model: ModelByKit[K];
  position?: readonly [number, number, number];
  /** Euler XYZ, radians. */
  rotation?: readonly [number, number, number];
  /** Uniform number or per-axis tuple. */
  scale?: number | readonly [number, number, number];
  /** Multiplies the model's palette colour (via vertex colours; no extra draw call). */
  tint?: string;
}

/** Handy typed constructor so `model` is checked against the chosen kit. */
export function place<K extends KitName>(
  kit: K,
  model: ModelByKit[K],
  transform: Omit<Placement<K>, 'kit' | 'model'> = {},
): Placement<K> {
  return { kit, model, ...transform };
}

/**
 * Copies position/normal/uv into plain Float32 attributes + a Uint32 index. Meshopt-decoded
 * glTF geometry can arrive interleaved or with other component types; merging only works
 * reliably when every geometry has identical attribute layouts.
 */
function toPlainGeometry(src: BufferGeometry, tint: Color): BufferGeometry {
  const out = new BufferGeometry();
  const copy = (name: 'position' | 'normal' | 'uv', size: number) => {
    const a = src.getAttribute(name);
    if (!a) return;
    const arr = new Float32Array(a.count * size);
    for (let i = 0; i < a.count; i += 1) {
      arr[i * size] = a.getX(i);
      arr[i * size + 1] = a.getY(i);
      if (size > 2) arr[i * size + 2] = a.getZ(i);
    }
    out.setAttribute(name, new BufferAttribute(arr, size));
  };
  copy('position', 3);
  copy('normal', 3);
  copy('uv', 2);
  const n = out.getAttribute('position').count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) {
    colors[i * 3] = tint.r;
    colors[i * 3 + 1] = tint.g;
    colors[i * 3 + 2] = tint.b;
  }
  out.setAttribute('color', new BufferAttribute(colors, 3));
  const idx = src.getIndex();
  if (idx) {
    const arr = new Uint32Array(idx.count);
    for (let i = 0; i < idx.count; i += 1) arr[i] = idx.getX(i);
    out.setIndex(new BufferAttribute(arr, 1));
  }
  return out;
}

interface MaterialTweaks {
  roughness: number;
  metalness: number;
}

const DEFAULT_TWEAKS: Record<KitName, MaterialTweaks> = {
  kaykit: { roughness: 0.86, metalness: 0 },
  holiday: { roughness: 0.78, metalness: 0 },
  furniture: { roughness: 0.82, metalness: 0 },
};

interface Baked {
  key: string;
  geometry: BufferGeometry;
  material: MeshStandardMaterial | MeshBasicMaterial;
}

function toLitMaterial(source: Material, kit: KitName): MeshStandardMaterial {
  // Kenney's furniture pack ships KHR_materials_unlit (→ MeshBasicMaterial); every pack is
  // re-expressed as a lit standard material so the room's light rig actually shades it.
  const withMap = source as Material & { map?: Texture | null; color?: { clone(): unknown } };
  const mat = new MeshStandardMaterial({
    map: withMap.map ?? null,
    vertexColors: true,
    ...DEFAULT_TWEAKS[kit],
  });
  if (withMap.color && 'copy' in mat.color) mat.color.copy(withMap.color as typeof mat.color);
  return mat;
}

function toUnlitMaterial(source: Material, tint: string): MeshBasicMaterial {
  const withMap = source as Material & { map?: Texture | null };
  return new MeshBasicMaterial({ map: withMap.map ?? null, color: tint, vertexColors: true });
}

/**
 * Bakes every placement's transform into the vertices and merges all meshes that share
 * a material, so a whole furnished room costs ~1 draw call per pack (README §9: <150).
 */
function bake(
  kits: Record<KitName, Kit>,
  placements: readonly Placement[],
  unlit: string | undefined,
): Baked[] {
  const groups = new Map<
    string,
    { geoms: BufferGeometry[]; material: MeshStandardMaterial | MeshBasicMaterial }
  >();
  const materialCache = new Map<Material, MeshStandardMaterial | MeshBasicMaterial>();
  const matrix = new Matrix4();
  const tintColor = new Color();
  const q = new Quaternion();
  const e = new Euler();

  for (const p of placements) {
    const kit = kits[p.kit];
    const root = findModel(kit, p.model);
    const s = p.scale ?? 1;
    const sv = typeof s === 'number' ? new Vector3(s, s, s) : new Vector3(s[0], s[1], s[2]);
    const pos = p.position ?? [0, 0, 0];
    const rot = p.rotation ?? [0, 0, 0];
    e.set(rot[0], rot[1], rot[2]);
    q.setFromEuler(e);
    matrix.compose(new Vector3(pos[0], pos[1], pos[2]), q, sv);

    root.updateWorldMatrix(true, true);
    root.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const geom = toPlainGeometry(child.geometry, tintColor.set(p.tint ?? "#ffffff"));
      geom.applyMatrix4(child.matrixWorld.clone().premultiply(matrix));
      const src = Array.isArray(child.material) ? child.material[0] : child.material;
      if (!src) return;
      let lit = materialCache.get(src);
      if (!lit) {
        lit = unlit ? toUnlitMaterial(src, unlit) : toLitMaterial(src, p.kit);
        materialCache.set(src, lit);
      }
      const key = lit.uuid;
      const group = groups.get(key) ?? { geoms: [], material: lit };
      group.geoms.push(geom);
      groups.set(key, group);
    });
  }

  const out: Baked[] = [];
  for (const [key, g] of groups) {
    const merged = mergeGeometries(g.geoms, false);
    for (const geom of g.geoms) geom.dispose();
    if (merged) out.push({ key, geometry: merged, material: g.material });
  }
  return out;
}

interface StaticBatchProps {
  placements: readonly Placement[];
  castShadow?: boolean;
  receiveShadow?: boolean;
  /** Render flat-shaded (MeshBasicMaterial) multiplied by this tint; for distant scenery. */
  unlit?: string;
}

export function StaticBatch({
  placements,
  castShadow = true,
  receiveShadow = true,
  unlit,
}: StaticBatchProps) {
  const kaykit = useKit('kaykit');
  const holiday = useKit('holiday');
  const furniture = useKit('furniture');

  const baked = useMemo(
    () => bake({ kaykit, holiday, furniture }, placements, unlit),
    [kaykit, holiday, furniture, placements, unlit],
  );

  useEffect(
    () => () => {
      for (const b of baked) {
        b.geometry.dispose();
        b.material.dispose();
      }
    },
    [baked],
  );

  return (
    <group>
      {baked.map((b) => (
        <mesh
          key={b.key}
          geometry={b.geometry}
          material={b.material}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </group>
  );
}
