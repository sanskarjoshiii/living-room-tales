import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedMesh, Object3D } from 'three';
import { TREE } from './anchors.js';
import { PALETTE } from './palette.js';

const BULBS = 44;
const TREE_H = 2.29 * TREE.scale;
const BULB_COLORS = ['#ffd27a', '#fff0cf', '#ff9f6b', '#9fd8ff', '#ffd27a', '#ff8fa3'];

/**
 * Twinkling fairy lights spiralled down the Kenney tree + a small warm light that
 * glows on the presents and the wall behind. The tree mesh itself lives in RoomLayout's batch.
 */
export function TreeLights() {
  const bulbs = useRef<InstancedMesh>(null);
  const base = useMemo(() => BULB_COLORS.map((c) => new Color(c)), []);
  const tmp = useMemo(() => new Color(), []);
  const phases = useMemo(
    () => Array.from({ length: BULBS }, (_, i) => (i * 2.399) % (Math.PI * 2)),
    [],
  );

  useLayoutEffect(() => {
    const mesh = bulbs.current;
    if (!mesh) return;
    const dummy = new Object3D();
    for (let i = 0; i < BULBS; i += 1) {
      const h = i / (BULBS - 1); // 0 bottom → 1 top
      const y = 0.42 + h * (TREE_H - 0.95);
      // cone silhouette, a touch outside the foliage so bulbs read
      const r = (0.64 * TREE.scale + 0.04) * (1 - h * 0.92);
      const a = h * Math.PI * 2 * 4.2;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    const mesh = bulbs.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < BULBS; i += 1) {
      const k = 0.62 + 0.38 * Math.sin(t * (1.3 + (i % 5) * 0.37) + (phases[i] ?? 0));
      const c = base[i % base.length];
      if (c) mesh.setColorAt(i, tmp.copy(c).multiplyScalar(0.35 + k * 1.3));
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group position={[TREE.position[0], 0, TREE.position[2]]}>
      <instancedMesh ref={bulbs} args={[undefined, undefined, BULBS]} frustumCulled={false}>
        <sphereGeometry args={[0.032, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <pointLight position={[0, TREE_H * 0.55, 0.9]} color={PALETTE.fireGold} intensity={5} distance={4.2} decay={1.6} />
    </group>
  );
}
