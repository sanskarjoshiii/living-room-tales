import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  type SpotLight,
} from 'three';
import { ROOM, WINDOW } from './anchors.js';
import { PALETTE } from './palette.js';
import {
  createFrostTexture,
  createMoonPoolTexture,
  createNightSkyTexture,
} from './textures.js';
import { place, StaticBatch, type Placement } from './assets/StaticBatch.js';
import { BoxBatch, type BoxSpec } from './BoxBatch.js';

const [WX, WY] = WINDOW.position;
const WZ = ROOM.backZ;

// ───────────── The world outside: sky, snowy ground, distant pines ─────────────

const OUTSIDE_TREES: readonly Placement[] = [
  place('holiday', 'tree-snow-a', { position: [-5.4, 0.25, -6.5], scale: 2.1 }),
  place('holiday', 'tree-snow-c', { position: [-7.6, 0.25, -7.8], scale: 2.5, rotation: [0, 1.2, 0] }),
  place('holiday', 'tree-snow-b', { position: [-3.4, 0.25, -8.4], scale: 2.3, rotation: [0, 2.2, 0] }),
  place('holiday', 'tree-snow-a', { position: [-9.6, 0.25, -9.4], scale: 2.8, rotation: [0, 0.6, 0] }),
  place('holiday', 'tree-snow-c', { position: [-6.0, 0.25, -11.6], scale: 3.1, rotation: [0, 3.1, 0] }),
  place('holiday', 'tree-snow-b', { position: [-11.4, 0.25, -12.5], scale: 3.2 }),
  place('holiday', 'tree-snow-a', { position: [-2.4, 0.25, -12.8], scale: 3.0, rotation: [0, 4.0, 0] }),
  place('holiday', 'tree-snow-c', { position: [-8.6, 0.25, -14.6], scale: 3.6 }),
  place('holiday', 'tree-snow-b', { position: [-13.8, 0.25, -15.5], scale: 3.8, rotation: [0, 1.7, 0] }),
  place('holiday', 'rocks-medium', { position: [-4.6, 0.2, -5.2], scale: 1.8, rotation: [0, 0.4, 0] }),
  place('holiday', 'snow-pile', { position: [-3.9, 0.2, -4.0], scale: 3.2 }),
];

/** Where the moon sits in the sky texture (u, v from top-left). */
const SKY = { cx: -10.5, cy: 5.2, z: -22, w: 38, h: 20 } as const;

function Outside() {
  const sky = useMemo(() => createNightSkyTexture(), []);
  useEffect(() => () => sky.dispose(), [sky]);
  return (
    <group>
      <mesh position={[SKY.cx, SKY.cy, SKY.z]}>
        <planeGeometry args={[SKY.w, SKY.h]} />
        <meshBasicMaterial map={sky} fog={false} />
      </mesh>
      {/* Rolling moonlit snowfield */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.1, -17]}>
        <planeGeometry args={[40, 24]} />
        <meshBasicMaterial color="#5f77a3" />
      </mesh>
      {[
        [-3, -7.6, 7.2, 0.9],
        [-12.5, -11.5, 11, 1.4],
        [-6.5, -15.5, 14, 1.9],
      ].map(([x, z, r, h], i) => (
        <mesh key={i} position={[x ?? 0, -(r ?? 1) + (h ?? 1) + 0.1, z ?? 0]} scale={[1, 1, 0.3]}>
          <sphereGeometry args={[r ?? 1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2 + 0.2]} />
          <meshBasicMaterial color={i === 0 ? '#7890bb' : i === 1 ? '#6c84af' : '#5f77a3'} />
        </mesh>
      ))}
      <StaticBatch placements={OUTSIDE_TREES} castShadow={false} receiveShadow={false} unlit="#7d93c0" />
    </group>
  );
}

// ───────────── Falling snow (GPU animated, zero per-frame CPU work) ─────────────

const SNOW_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uHeight;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float speed = 0.35 + fract(aSeed * 7.13) * 0.55;
    p.y = mod(p.y - uTime * speed, uHeight);
    p.x += sin(uTime * 0.55 + aSeed * 40.0) * 0.35;
    p.z += cos(uTime * 0.4 + aSeed * 23.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + fract(aSeed * 3.7)) * (14.0 / max(-mv.z, 0.5));
    vAlpha = smoothstep(0.0, 0.6, p.y) * smoothstep(uHeight, uHeight - 1.0, p.y);
  }
`;

const SNOW_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.05, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.92, 0.96, 1.0), a * 0.9);
  }
`;

function SnowFall() {
  const { geometry, material } = useMemo(() => {
    const count = 520;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    let s = 91;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = -12 + rnd() * 11; // outside, to the left of the house
      positions[i * 3 + 1] = rnd() * 7;
      positions[i * 3 + 2] = -3.4 - rnd() * 8;
      seeds[i] = rnd();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    const mat = new ShaderMaterial({
      vertexShader: SNOW_VERT,
      fragmentShader: SNOW_FRAG,
      uniforms: { uTime: { value: 0 }, uSize: { value: 5.5 }, uHeight: { value: 7 } },
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    return { geometry: geo, material: mat };
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock }) => {
    const uTime = material.uniforms.uTime;
    if (uTime) uTime.value = clock.getElapsedTime();
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

// ───────────── The window itself ─────────────

const FRAME_Z = WZ + 0.02;

const WINDOW_BOXES: BoxSpec[] = (() => {
  const { width: w, height: h } = WINDOW;
  const [cx, cy] = [WX, WY];
  const bar = 0.07;
  const wood = PALETTE.walnut;
  const trim = PALETTE.trim;
  const at = (x: number, y: number, z: number): [number, number, number] => [cx + x, cy + y, z];
  return [
    // reveal inside the wall thickness
    { position: at(-w / 2, 0, WZ - 0.07), size: [0.03, h, 0.14], color: wood },
    { position: at(w / 2, 0, WZ - 0.07), size: [0.03, h, 0.14], color: wood },
    { position: at(0, h / 2, WZ - 0.07), size: [w, 0.03, 0.14], color: wood },
    // sash: outer frame, mullion, transom
    { position: at(0, h / 2 - bar / 2, WZ - 0.06), size: [w, bar, 0.06], color: wood },
    { position: at(0, -h / 2 + bar / 2, WZ - 0.06), size: [w, bar, 0.06], color: wood },
    { position: at(-w / 2 + bar / 2, 0, WZ - 0.06), size: [bar, h, 0.06], color: wood },
    { position: at(w / 2 - bar / 2, 0, WZ - 0.06), size: [bar, h, 0.06], color: wood },
    { position: at(0, 0, WZ - 0.06), size: [0.05, h, 0.06], color: wood },
    { position: at(0, h * 0.16, WZ - 0.06), size: [w, 0.05, 0.06], color: wood },
    // casing on the room side
    { position: at(0, h / 2 + 0.07, FRAME_Z + 0.015), size: [w + 0.28, 0.14, 0.05], color: trim },
    { position: at(-w / 2 - 0.07, 0, FRAME_Z + 0.015), size: [0.14, h + 0.14, 0.05], color: trim },
    { position: at(w / 2 + 0.07, 0, FRAME_Z + 0.015), size: [0.14, h + 0.14, 0.05], color: trim },
    // deep sill + apron (sill top = WINDOW.sillY, where prop slots rest)
    { position: at(0, -h / 2 - 0.025, FRAME_Z + 0.1), size: [w + 0.46, 0.05, 0.3], color: trim },
    { position: at(0, -h / 2 - 0.16, FRAME_Z + 0.03), size: [w + 0.2, 0.2, 0.06], color: trim },
  ];
})();

function WindowFrame() {
  const frost = useMemo(() => createFrostTexture(), []);
  useEffect(() => () => frost.dispose(), [frost]);
  const { width: w, height: h } = WINDOW;
  const bar = 0.07;
  return (
    <group>
      <BoxBatch boxes={WINDOW_BOXES} roughness={0.55} />
      {/* Glass with frost creeping in from the edges */}
      <mesh position={[WX, WY, WZ - 0.045]}>
        <planeGeometry args={[w - bar * 2, h - bar * 2]} />
        <meshStandardMaterial color="#bcd6ff" transparent opacity={0.1} roughness={0.05} metalness={0.1} depthWrite={false} />
      </mesh>
      <mesh position={[WX, WY, WZ - 0.04]}>
        <planeGeometry args={[w - bar * 2, h - bar * 2]} />
        <meshBasicMaterial map={frost} transparent opacity={0.85} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

/** Soft pools of moonlight on the floor, shaped like the window's panes. */
function MoonPool() {
  const tex = useMemo(() => createMoonPoolTexture(), []);
  const geo = useMemo(() => new PlaneGeometry(1, 1), []);
  useEffect(
    () => () => {
      tex.dispose();
      geo.dispose();
    },
    [tex, geo],
  );
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, -0.38]} position={[-2.35, 0.016, -0.55]} scale={[1.7, 2.6, 1]}>
      <meshBasicMaterial
        map={tex}
        color="#6f92d6"
        transparent
        opacity={0.28}
        blending={AdditiveBlending}
        depthWrite={false}
        fog={false}
        side={DoubleSide}
      />
    </mesh>
  );
}

/** Cold moonlight "from the window": a spot light with no shadows (the lamp is the only caster). */
function MoonLight() {
  const light = useRef<SpotLight>(null);
  const target = useRef<Object3D>(null);
  useLayoutEffect(() => {
    if (light.current && target.current) light.current.target = target.current;
  }, []);
  return (
    <>
      <spotLight
        ref={light}
        position={[WX - 0.2, 3.4, WZ + 0.25]}
        color={PALETTE.moonBlue}
        intensity={80}
        angle={0.78}
        penumbra={1}
        distance={11}
        decay={1.7}
      />
      <object3D ref={target} position={[-2.0, 0, 0.9]} />
    </>
  );
}

export function WinterWindow() {
  return (
    <group>
      <Outside />
      <SnowFall />
      <WindowFrame />
      <MoonPool />
      <MoonLight />
    </group>
  );
}
