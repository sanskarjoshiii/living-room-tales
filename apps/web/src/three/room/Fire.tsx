import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  PlaneGeometry,
  ShaderMaterial,
  type PointLight,
} from 'three';
import { PALETTE } from './palette.js';

const FLAME_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// A tongue of flame: shaped by a height-dependent width mask, licked sideways by
// cheap sine "noise", orange at the edges → gold → near-white core.
const FLAME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    float t = uTime * 1.0 + uPhase;
    float lick = sin(uv.y * 9.0 - t * 6.5 + sin(uv.x * 7.0 + t * 2.1) * 1.6)
               + 0.5 * sin(uv.y * 17.0 - t * 11.0 + uPhase);
    float x = (uv.x - 0.5) + lick * 0.045 * uv.y * uv.y;
    float halfWidth = 0.46 * pow(1.0 - uv.y, 0.85) * (0.75 + 0.25 * sin(t * 3.0 + uPhase * 4.0));
    float body = smoothstep(halfWidth, halfWidth * 0.35, abs(x));
    float fade = smoothstep(1.0, 0.25, uv.y) * smoothstep(0.0, 0.08, uv.y);
    float core = smoothstep(halfWidth * 0.55, 0.0, abs(x)) * smoothstep(0.75, 0.0, uv.y);
    vec3 col = mix(vec3(0.95, 0.28, 0.04), vec3(1.0, 0.72, 0.18), smoothstep(0.0, 0.6, body));
    col = mix(col, vec3(1.0, 0.95, 0.7), core);
    float a = body * fade;
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a * 0.95);
  }
`;

const SPARK_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vLife;
  void main() {
    float life = fract(uTime * (0.18 + fract(aSeed * 5.3) * 0.22) + aSeed);
    vec3 p = position;
    p.y += life * (0.5 + fract(aSeed * 9.7) * 0.5);
    p.x += sin(life * 6.0 + aSeed * 50.0) * 0.08 * life;
    p.z += cos(life * 5.0 + aSeed * 31.0) * 0.05 * life;
    vLife = 1.0 - life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.6 + fract(aSeed * 13.1) * 2.2) * (10.0 / max(-mv.z, 0.5));
  }
`;

const SPARK_FRAG = /* glsl */ `
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vLife;
    if (a < 0.02) discard;
    gl_FragColor = vec4(1.0, 0.6 + 0.3 * vLife, 0.2, a);
  }
`;

interface FireProps {
  /** Local origin = centre of the firebox floor. */
  position: readonly [number, number, number];
}

/** Flames + rising sparks + a flickering orange point light. */
export function Fire({ position }: FireProps) {
  const lightRef = useRef<PointLight>(null);

  const flames = useMemo(() => {
    const geo = new PlaneGeometry(1, 1);
    geo.translate(0, 0.5, 0);
    const mats = [0, 1.7, 3.3, 4.6].map(
      (phase) =>
        new ShaderMaterial({
          vertexShader: FLAME_VERT,
          fragmentShader: FLAME_FRAG,
          uniforms: { uTime: { value: 0 }, uPhase: { value: phase } },
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
          side: DoubleSide,
          fog: false,
        }),
    );
    return { geo, mats };
  }, []);

  const sparks = useMemo(() => {
    const count = 26;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    let s = 17;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rnd() - 0.5) * 0.5;
      pos[i * 3 + 1] = 0.25 + rnd() * 0.2;
      pos[i * 3 + 2] = (rnd() - 0.5) * 0.18;
      seed[i] = rnd();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new BufferAttribute(seed, 1));
    const mat = new ShaderMaterial({
      vertexShader: SPARK_VERT,
      fragmentShader: SPARK_FRAG,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    });
    return { geo, mat };
  }, []);

  useEffect(
    () => () => {
      flames.geo.dispose();
      flames.mats.forEach((m) => m.dispose());
      sparks.geo.dispose();
      sparks.mat.dispose();
    },
    [flames, sparks],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (const m of flames.mats) {
      const u = m.uniforms.uTime;
      if (u) u.value = t;
    }
    const su = sparks.mat.uniforms.uTime;
    if (su) su.value = t;

    // Layered incommensurate sines read as an irregular wood fire, not a sine wave.
    const flicker =
      1 +
      Math.sin(t * 7.1) * 0.07 +
      Math.sin(t * 12.7 + 1.3) * 0.05 +
      Math.sin(t * 3.3 + 0.4) * 0.07 +
      Math.sin(t * 23.0) * 0.025;
    if (lightRef.current) lightRef.current.intensity = 10 * flicker;
  });

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Three crossed flame cards + one small tongue */}
      <mesh geometry={flames.geo} material={flames.mats[0]} position={[0, 0.08, 0]} scale={[0.62, 0.62, 1]} />
      <mesh
        geometry={flames.geo}
        material={flames.mats[1]}
        position={[0.04, 0.08, 0.02]}
        rotation={[0, Math.PI / 3, 0]}
        scale={[0.5, 0.52, 1]}
      />
      <mesh
        geometry={flames.geo}
        material={flames.mats[2]}
        position={[-0.05, 0.08, -0.02]}
        rotation={[0, -Math.PI / 3, 0]}
        scale={[0.46, 0.46, 1]}
      />
      <mesh
        geometry={flames.geo}
        material={flames.mats[3]}
        position={[0.16, 0.09, 0.05]}
        rotation={[0, 0.4, 0]}
        scale={[0.3, 0.34, 1]}
      />
      <points geometry={sparks.geo} material={sparks.mat} frustumCulled={false} />
      <pointLight
        ref={lightRef}
        position={[0, 0.42, 0.34]}
        color={PALETTE.fireOrange}
        intensity={10}
        distance={9}
        decay={1.5}
      />
    </group>
  );
}
