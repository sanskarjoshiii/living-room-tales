import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferGeometry, ConeGeometry, Quaternion, Vector3, type Group } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { STAR_LANTERN } from './anchors.js';
import { PALETTE } from './palette.js';
import { createSoftBlobTexture } from './textures.js';

/**
 * A kandil / parol: the paper star hung at Diwali and Christmas in Indian homes.
 * 26-point (stellated rhombicuboctahedron) built from 4-sided cones: 6 long axis spikes,
 * 12 mid edge spikes, 8 short corner spikes. Two merged geometries → 2 draw calls.
 */
function buildStar(): { longSpikes: BufferGeometry; shortSpikes: BufferGeometry } {
  const up = new Vector3(0, 1, 0);
  const q = new Quaternion();
  const make = (dir: Vector3, len: number, radius: number): BufferGeometry => {
    const g = new ConeGeometry(radius, len, 4, 1, true);
    g.translate(0, len / 2, 0);
    g.rotateY(Math.PI / 4);
    q.setFromUnitVectors(up, dir.clone().normalize());
    g.applyQuaternion(q);
    return g;
  };
  const longG: BufferGeometry[] = [];
  const shortG: BufferGeometry[] = [];
  for (const axis of [0, 1, 2]) {
    for (const sign of [-1, 1]) {
      const d = new Vector3();
      d.setComponent(axis, sign);
      longG.push(make(d, 0.34, 0.12));
    }
  }
  for (const sx of [-1, 0, 1]) {
    for (const sy of [-1, 0, 1]) {
      for (const sz of [-1, 0, 1]) {
        const n = Math.abs(sx) + Math.abs(sy) + Math.abs(sz);
        if (n === 2) longG.push(make(new Vector3(sx, sy, sz), 0.27, 0.095));
        if (n === 3) shortG.push(make(new Vector3(sx, sy, sz), 0.2, 0.085));
      }
    }
  }
  const longSpikes = mergeGeometries(longG, false);
  const shortSpikes = mergeGeometries(shortG, false);
  for (const g of [...longG, ...shortG]) g.dispose();
  if (!longSpikes || !shortSpikes) throw new Error('star merge failed');
  return { longSpikes, shortSpikes };
}

export function StarLantern() {
  const group = useRef<Group>(null);
  const star = useMemo(buildStar, []);
  const glowTex = useMemo(() => createSoftBlobTexture(), []);

  useEffect(
    () => () => {
      star.longSpikes.dispose();
      star.shortSpikes.dispose();
      glowTex.dispose();
    },
    [star, glowTex],
  );

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    g.rotation.z = Math.sin(t * 0.7) * 0.035;
    g.rotation.x = Math.sin(t * 0.53 + 1) * 0.025;
    // slow turn + a candle-like breathing glow
    g.children[1]?.rotation.set(0, t * 0.25, 0);
  });

  const [x, y, z] = STAR_LANTERN.position;
  const hang = STAR_LANTERN.hangFromY - y;

  return (
    <group position={[x, STAR_LANTERN.hangFromY, z]}>
      <group ref={group}>
        {/* cord */}
        <mesh position={[0, -hang / 2 + 0.3, 0]}>
          <cylinderGeometry args={[0.006, 0.006, hang - 0.6, 6]} />
          <meshStandardMaterial color={PALETTE.brass} metalness={0.7} roughness={0.4} />
        </mesh>
        <group position={[0, -hang, 0]}>
          <mesh geometry={star.longSpikes}>
            <meshStandardMaterial
              color="#f6e7c1"
              emissive={PALETTE.marigold}
              emissiveIntensity={1.35}
              roughness={0.7}
              flatShading
              side={2}
            />
          </mesh>
          <mesh geometry={star.shortSpikes}>
            <meshStandardMaterial
              color="#d9402f"
              emissive="#ff5a30"
              emissiveIntensity={1.15}
              roughness={0.7}
              flatShading
              side={2}
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.13, 0]} />
            <meshBasicMaterial color="#ffe9a8" />
          </mesh>
          {/* tassel */}
          <mesh position={[0, -0.5, 0]}>
            <coneGeometry args={[0.045, 0.2, 8]} />
            <meshStandardMaterial color={PALETTE.marigold} emissive={PALETTE.marigold} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.16, 5]} />
            <meshStandardMaterial color={PALETTE.brass} />
          </mesh>
        </group>
        {/* soft halo, camera-facing sprite */}
        <sprite position={[0, -hang, 0]} scale={[1.7, 1.7, 1]}>
          <spriteMaterial map={glowTex} color="#ffae4d" transparent opacity={0.32} blending={AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
      </group>
    </group>
  );
}
