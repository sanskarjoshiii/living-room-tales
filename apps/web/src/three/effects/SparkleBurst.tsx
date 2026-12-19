import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, type Points, type PointsMaterial } from 'three';

interface SparkleBurstProps {
  spawnedAt: number;
}

const SPARKLE_COUNT = 26;
const DURATION_SEC = 1.1;

/**
 * Golden star burst that expands and fades out when a memory prop pops into the room.
 */
export function SparkleBurst({ spawnedAt }: SparkleBurstProps) {
  const pointsRef = useRef<Points>(null);
  const matRef = useRef<PointsMaterial>(null);

  const { geometry, velocities } = useMemo(() => {
    const pos = new Float32Array(SPARKLE_COUNT * 3);
    const vel = new Float32Array(SPARKLE_COUNT * 3);

    for (let i = 0; i < SPARKLE_COUNT; i += 1) {
      const theta = (i / SPARKLE_COUNT) * Math.PI * 2 + (i % 3) * 0.4;
      const phi = 0.25 + ((i * 7) % 11) * 0.09;
      const speed = 0.55 + ((i * 13) % 9) * 0.08;
      vel[i * 3] = Math.cos(theta) * Math.sin(phi) * speed;
      vel[i * 3 + 1] = Math.cos(phi) * speed * 0.9 + 0.35;
      vel[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * speed;
    }

    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    return { geometry: geo, velocities: vel };
  }, []);

  useFrame(() => {
    const pts = pointsRef.current;
    const mat = matRef.current;
    if (!pts || !mat) return;

    const ageSec = (performance.now() - spawnedAt) / 1000;
    if (ageSec < 0 || ageSec > DURATION_SEC) {
      pts.visible = false;
      return;
    }

    pts.visible = true;
    const t = ageSec / DURATION_SEC;
    const ease = 1 - (1 - t) * (1 - t);

    const attr = pts.geometry.getAttribute('position');
    if (attr instanceof BufferAttribute) {
      for (let i = 0; i < SPARKLE_COUNT; i += 1) {
        const vx = velocities[i * 3] ?? 0;
        const vy = velocities[i * 3 + 1] ?? 0;
        const vz = velocities[i * 3 + 2] ?? 0;
        attr.setXYZ(i, vx * ease, 0.18 + vy * ease - 0.35 * t * t, vz * ease);
      }
      attr.needsUpdate = true;
    }

    mat.opacity = Math.max(0, 1 - t);
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        color="#fde047"
        size={0.075}
        transparent
        opacity={1}
        sizeAttenuation
      />
    </points>
  );
}
