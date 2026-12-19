import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  DoubleSide,
  InstancedMesh,
  LatheGeometry,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FIREPLACE, POUFS, ROOM, SOFA } from './anchors.js';
import { PALETTE } from './palette.js';
import {
  createRangoliTexture,
  createSoftBlobTexture,
  createTartanTexture,
} from './textures.js';

// ───────────── Floor poufs (the two floor seats) ─────────────

function useRoundedDrum(): LatheGeometry {
  const geo = useMemo(() => {
    const pts: Vector2[] = [];
    const prof: Array<[number, number]> = [
      [0, 0],
      [0.38, 0],
      [0.45, 0.04],
      [0.48, 0.14],
      [0.48, 0.26],
      [0.44, 0.35],
      [0.3, 0.385],
      [0.12, 0.372],
      [0.0, 0.352],
    ];
    for (const [x, y] of prof) pts.push(new Vector2(x, y));
    return new LatheGeometry(pts, 36);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
}

export function Poufs() {
  const drum = useRoundedDrum();
  return (
    <group>
      {POUFS.map((p) => (
        <group key={p.position[0]} position={[p.position[0], 0, p.position[2]]}>
          <mesh geometry={drum} receiveShadow>
            <meshStandardMaterial color={p.color} roughness={0.92} />
          </mesh>
          {/* tufting button + a hand-stitched seam ring */}
          <mesh position={[0, 0.36, 0]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshStandardMaterial color={PALETTE.brass} metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.478, 0.006, 6, 48]} />
            <meshStandardMaterial color={PALETTE.linen} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ───────────── Steaming chai ─────────────

const STEAM_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vLife;
  void main() {
    float life = fract(uTime * (0.22 + fract(aSeed * 3.1) * 0.12) + aSeed);
    vec3 p = position;
    p.y += life * 0.3;
    p.x += sin(life * 7.0 + aSeed * 30.0) * 0.025 * life;
    p.z += cos(life * 6.0 + aSeed * 17.0) * 0.02 * life;
    vLife = life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (7.0 + life * 16.0) * (6.0 / max(-mv.z, 0.5));
  }
`;
const STEAM_FRAG = /* glsl */ `
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * sin(vLife * 3.14159) * 0.22;
    if (a < 0.01) discard;
    gl_FragColor = vec4(1.0, 0.96, 0.9, a);
  }
`;

function ChaiCup({ position, rotation = 0 }: { position: readonly [number, number, number]; rotation?: number }) {
  const { geo, mat } = useMemo(() => {
    const count = 9;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = ((i * 37) % 10) / 10 * 0.04 - 0.02;
      pos[i * 3 + 1] = 0.12;
      pos[i * 3 + 2] = ((i * 53) % 10) / 10 * 0.04 - 0.02;
      seed[i] = i / count;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new BufferAttribute(seed, 1));
    const m = new ShaderMaterial({
      vertexShader: STEAM_VERT,
      fragmentShader: STEAM_FRAG,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
    });
    return { geo: g, mat: m };
  }, []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useFrame(({ clock }) => {
    const u = mat.uniforms.uTime;
    if (u) u.value = clock.getElapsedTime() + position[0] * 3;
  });
  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotation, 0]}>
      {/* saucer */}
      <mesh position={[0, 0.008, 0]} receiveShadow>
        <cylinderGeometry args={[0.1, 0.085, 0.016, 28]} />
        <meshStandardMaterial color="#f1e3c4" roughness={0.35} />
      </mesh>
      {/* cup */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.062, 0.042, 0.088, 28]} />
        <meshStandardMaterial color="#f7efe0" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.058, 0]}>
        <torusGeometry args={[0.052, 0.004, 6, 28]} />
        <meshStandardMaterial color={PALETTE.terracotta} roughness={0.5} />
      </mesh>
      {/* handle */}
      <mesh position={[0.07, 0.065, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.022, 0.006, 6, 14, Math.PI * 1.3]} />
        <meshStandardMaterial color="#f7efe0" roughness={0.3} />
      </mesh>
      {/* masala chai surface */}
      <mesh position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.056, 24]} />
        <meshStandardMaterial color="#b9733a" roughness={0.25} emissive="#5a2d10" emissiveIntensity={0.25} />
      </mesh>
      <points geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}

export function ChaiCups() {
  return (
    <group>
      <ChaiCup position={[-0.98, 0.4, 0.62]} rotation={0.6} />
      <ChaiCup position={[0.96, 0.4, 0.55]} rotation={-0.9} />
    </group>
  );
}

// ───────────── Diyas (3 draw calls for all of them) ─────────────

const DIYA_POSITIONS: ReadonlyArray<readonly [number, number, number]> = [
  [FIREPLACE.position[0] - 1.02, FIREPLACE.mantelY, ROOM.backZ + 0.3],
  [FIREPLACE.position[0] - 0.86, FIREPLACE.mantelY, ROOM.backZ + 0.4],
  [FIREPLACE.position[0] + 1.0, FIREPLACE.mantelY, ROOM.backZ + 0.34],
  // ring round the rangoli
  [3.0, 0.0, 1.75],
  [4.2, 0.0, 1.6],
  [3.6, 0.0, 2.45],
];

/** Terracotta bowl + wick lip (vertex-coloured, one merged geometry) */
function buildDiyaGeometry(): BufferGeometry {
  const bowl = new LatheGeometry(
    [new Vector2(0, 0), new Vector2(0.03, 0), new Vector2(0.055, 0.018), new Vector2(0.062, 0.04), new Vector2(0.05, 0.042), new Vector2(0.0, 0.034)],
    20,
  );
  const lip = new ConeGeometry(0.018, 0.04, 8);
  lip.rotateZ(-Math.PI / 2 + 0.3);
  lip.translate(0.062, 0.04, 0);
  const oil = new CircleGeometry(0.046, 18);
  oil.rotateX(-Math.PI / 2);
  oil.translate(0, 0.036, 0);
  const paint = (g: BufferGeometry, hex: string) => {
    const c = new Color(hex);
    const n = g.getAttribute('position').count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) {
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new BufferAttribute(arr, 3));
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'color') g.deleteAttribute(name);
  };
  paint(bowl, '#a8472a');
  paint(lip, '#a8472a');
  paint(oil, '#e8b04a');
  const merged = mergeGeometries([bowl.toNonIndexed(), lip.toNonIndexed(), oil.toNonIndexed()], false);
  if (!merged) throw new Error('diya merge failed');
  return merged;
}

export function Diyas() {
  const bowls = useRef<InstancedMesh>(null);
  const flames = useRef<InstancedMesh>(null);
  const bowlGeo = useMemo(buildDiyaGeometry, []);
  const flameGeo = useMemo(() => {
    const g = new ConeGeometry(0.014, 0.05, 8);
    g.translate(0, 0.025, 0);
    return g;
  }, []);
  const glow = useMemo(() => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(DIYA_POSITIONS.flatMap((p) => [p[0], p[1] + 0.07, p[2]])), 3));
    return geo;
  }, []);
  const glowTex = useMemo(() => createSoftBlobTexture(), []);
  const dummy = useMemo(() => new Object3D(), []);

  useLayoutEffect(() => {
    const m = bowls.current;
    if (!m) return;
    DIYA_POSITIONS.forEach((p, i) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, i * 1.3, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame(({ clock }) => {
    const m = flames.current;
    if (!m) return;
    const t = clock.getElapsedTime() * 8;
    DIYA_POSITIONS.forEach((p, i) => {
      dummy.position.set(p[0], p[1] + 0.045, p[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1 + Math.sin(t + i * 2.1) * 0.1, 1 + Math.sin(t * 1.7 + i) * 0.2, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  useEffect(
    () => () => {
      bowlGeo.dispose();
      flameGeo.dispose();
      glow.dispose();
      glowTex.dispose();
    },
    [bowlGeo, flameGeo, glow, glowTex],
  );

  return (
    <group>
      <instancedMesh ref={bowls} args={[bowlGeo, undefined, DIYA_POSITIONS.length]} frustumCulled={false}>
        <meshStandardMaterial vertexColors roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={flames} args={[flameGeo, undefined, DIYA_POSITIONS.length]} frustumCulled={false}>
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </instancedMesh>
      <points geometry={glow} frustumCulled={false}>
        <pointsMaterial map={glowTex} color="#ffa94d" size={0.4} transparent opacity={0.55} blending={AdditiveBlending} depthWrite={false} fog={false} sizeAttenuation />
      </points>
    </group>
  );
}

// ───────────── Rangoli ─────────────

export function Rangoli() {
  const tex = useMemo(() => createRangoliTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[3.6, 0.012, 1.8]} rotation={[-Math.PI / 2, 0, 0.3]} receiveShadow>
      <circleGeometry args={[0.62, 64]} />
      <meshStandardMaterial map={tex} transparent roughness={0.95} />
    </mesh>
  );
}

// ───────────── Tartan throw over the sofa back ─────────────

export function SofaThrow() {
  const { geo, tex } = useMemo(() => {
    const cols = 26;
    const rows = 26;
    const width = 0.95;
    const g = new PlaneGeometry(width, 1, cols, rows);
    // Profile of the cloth in (z, y): front drop → over the top → short back drop.
    const topY = SOFA.position[1] + 1.4;
    const topZ = SOFA.position[2] - 0.55;
    const profile: Array<[number, number]> = [
      [topZ + 0.62, topY - 0.62],
      [topZ + 0.2, topY - 0.14],
      [topZ + 0.07, topY + 0.015],
      [topZ - 0.05, topY + 0.015],
      [topZ - 0.13, topY - 0.12],
      [topZ - 0.15, topY - 0.32],
    ];
    const pos = g.attributes.position as BufferAttribute;
    const segs = profile.length - 1;
    for (let i = 0; i < pos.count; i += 1) {
      const u = pos.getX(i); // across
      const v = pos.getY(i) + 0.5; // 0..1 along the drape
      const f = Math.min(segs - 1e-6, v * segs);
      const k = Math.floor(f);
      const r = f - k;
      const a = profile[k] ?? profile[0] ?? [0, 0];
      const b = profile[k + 1] ?? a;
      const z = a[0] + (b[0] - a[0]) * r;
      const y = a[1] + (b[1] - a[1]) * r;
      // pleats: gentle folds that deepen toward the hanging edge
      const fold = Math.sin(u * 15 + v * 1.4) * 0.016 * (0.3 + v * 0.0 + (1 - v) * 0.9);
      pos.setXYZ(i, u + 0.52, y, z + fold);
    }
    g.computeVertexNormals();
    // tartan scale: 1 tile = 0.5 m
    const uv = g.attributes.uv as BufferAttribute;
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * (width / 0.5), uv.getY(i) * (1.6 / 0.5));
    return { geo: g, tex: createTartanTexture() };
  }, []);
  useEffect(
    () => () => {
      geo.dispose();
      tex.dispose();
    },
    [geo, tex],
  );
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={tex} roughness={1} side={DoubleSide} />
    </mesh>
  );
}

// ───────────── Burgundy velvet curtains ─────────────

function Curtain({ x, width, flip }: { x: number; width: number; flip?: boolean }) {
  const geo = useMemo(() => {
    const g = new PlaneGeometry(width, 3.45, 40, 1);
    const pos = g.attributes.position as BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      // deep box pleats, fuller at the bottom where the fabric pools
      pos.setZ(i, Math.sin(px * 38) * (0.035 + (0.5 - py / 3.45) * 0.03));
    }
    g.computeVertexNormals();
    return g;
  }, [width]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} position={[x, 1.78, ROOM.backZ + 0.12]} scale={[flip ? -1 : 1, 1, 1]}>
      <meshStandardMaterial color={PALETTE.burgundy} roughness={0.96} side={DoubleSide} />
    </mesh>
  );
}

export function Curtains() {
  return (
    <group>
      <Curtain x={-4.5} width={0.55} />
      <Curtain x={-2.6} width={0.55} flip />
      {/* brass rod + finials */}
      <mesh position={[-3.55, 3.55, ROOM.backZ + 0.16]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 2.5, 10]} />
        <meshStandardMaterial color={PALETTE.brass} metalness={0.8} roughness={0.3} />
      </mesh>
      {[-4.82, -2.28].map((x) => (
        <mesh key={x} position={[x, 3.55, ROOM.backZ + 0.16]}>
          <sphereGeometry args={[0.04, 12, 10]} />
          <meshStandardMaterial color={PALETTE.brass} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

// ───────────── Contact shadows (one instanced draw) ─────────────

interface Blob {
  x: number;
  z: number;
  w: number;
  d: number;
  o?: number;
  rot?: number;
}

const BLOBS: readonly Blob[] = [
  { x: 0, z: -1.5, w: 4.1, d: 2.3, o: 0.55 }, // sofa
  { x: 0, z: 0.4, w: 2.4, d: 1.5, o: 0.5 }, // coffee table
  { x: -2.8, z: 0.15, w: 1.8, d: 1.8, o: 0.5 }, // left armchair
  { x: 2.8, z: 0.15, w: 1.8, d: 1.8, o: 0.5 }, // right armchair
  { x: -0.95, z: 1.5, w: 1.25, d: 1.25, o: 0.55 }, // pouf
  { x: 0.95, z: 1.5, w: 1.25, d: 1.25, o: 0.55 }, // pouf
  { x: 2.35, z: -2.0, w: 1.0, d: 1.0, o: 0.5 }, // side table
  { x: -2.25, z: -2.0, w: 0.9, d: 0.9, o: 0.5 }, // lamp
  { x: -3.5, z: -1.2, w: 3.2, d: 3.2, o: 0.6 }, // tree
  { x: 4.3, z: 1.9, w: 1.8, d: 2.8, o: 0.5 }, // cabinet
  { x: -4.1, z: 2.5, w: 1.0, d: 1.0, o: 0.4 }, // plant
];

export function ContactShadows() {
  const ref = useRef<InstancedMesh>(null);
  const tex = useMemo(() => createSoftBlobTexture(), []);
  const geo = useMemo(() => new PlaneGeometry(1, 1), []);
  useEffect(
    () => () => {
      tex.dispose();
      geo.dispose();
    },
    [tex, geo],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const d = new Object3D();
    BLOBS.forEach((b, i) => {
      d.position.set(b.x, 0.006 + i * 0.0002, b.z);
      d.rotation.set(-Math.PI / 2, 0, b.rot ?? 0);
      d.scale.set(b.w, b.d, 1);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, BLOBS.length]} frustumCulled={false}>
      <meshBasicMaterial map={tex} color="#000000" transparent opacity={0.55} depthWrite={false} fog={false} />
    </instancedMesh>
  );
}
