import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, type Points } from 'three';

const SNOW_COUNT = 110;

/**
 * Wooden-paned winter window on the left wall with soft night fog and slow snowfall.
 */
export function WinterWindow() {
  const pointsRef = useRef<Points>(null);

  const { geometry, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(SNOW_COUNT * 3);
    const spd = new Float32Array(SNOW_COUNT);
    const phs = new Float32Array(SNOW_COUNT);

    // Deterministic seed for initial flake layout
    let seed = 4219;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < SNOW_COUNT; i += 1) {
      // Local space outside the window pane (x < 0 is outside the room)
      positions[i * 3] = -0.25 - nextRand() * 0.85;
      positions[i * 3 + 1] = (nextRand() - 0.5) * 2.1;
      positions[i * 3 + 2] = (nextRand() - 0.5) * 2.0;
      spd[i] = 0.22 + nextRand() * 0.28;
      phs[i] = nextRand() * Math.PI * 2;
    }

    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    return { geometry: geo, speeds: spd, phases: phs };
  }, []);

  useFrame(({ clock }, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const posAttr = pts.geometry.getAttribute('position');
    if (!(posAttr instanceof BufferAttribute)) return;

    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < SNOW_COUNT; i += 1) {
      const speed = speeds[i] ?? 0.25;
      const phase = phases[i] ?? 0;
      let y = posAttr.getY(i) - speed * dt;
      let z = posAttr.getZ(i) + Math.sin(t * 0.8 + phase) * 0.12 * dt;

      if (y < -1.05) {
        y = 1.05;
      }
      if (z > 1.05) z = -1.05;
      if (z < -1.05) z = 1.05;

      posAttr.setY(i, y);
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group position={[-3.95, 2.25, -0.15]}>
      {/* Deep twilight sky backdrop outside the window */}
      <mesh position={[-1.15, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.5, 2.4]} />
        <meshBasicMaterial color="#122038" />
      </mesh>

      {/* Soft winter fog band along bottom of window view */}
      <mesh position={[-0.75, -0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, 1.1]} />
        <meshBasicMaterial color="#58749c" transparent opacity={0.32} />
      </mesh>

      {/* Pale winter moon glow */}
      <mesh position={[-1.05, 0.58, -0.45]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.24, 24]} />
        <meshBasicMaterial color="#dbeafe" transparent opacity={0.85} />
      </mesh>

      {/* Drifting snow particles */}
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial color="#f0f9ff" size={0.048} transparent opacity={0.88} sizeAttenuation />
      </points>

      {/* Frosted glass pane */}
      <mesh position={[-0.04, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.1, 1.9]} />
        <meshStandardMaterial
          color="#93c5fd"
          transparent
          opacity={0.14}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* Timber outer window frame (top, bottom sill, left, right) */}
      <mesh position={[0.04, 1.0, 0]}>
        <boxGeometry args={[0.16, 0.12, 2.3]} />
        <meshStandardMaterial color="#5c3a24" roughness={0.75} />
      </mesh>
      <mesh position={[0.08, -1.0, 0]}>
        <boxGeometry args={[0.24, 0.12, 2.38]} />
        <meshStandardMaterial color="#6b442a" roughness={0.7} />
      </mesh>
      <mesh position={[0.04, 0, -1.08]}>
        <boxGeometry args={[0.16, 1.92, 0.14]} />
        <meshStandardMaterial color="#5c3a24" roughness={0.75} />
      </mesh>
      <mesh position={[0.04, 0, 1.08]}>
        <boxGeometry args={[0.16, 1.92, 0.14]} />
        <meshStandardMaterial color="#5c3a24" roughness={0.75} />
      </mesh>

      {/* Cross mullions */}
      <mesh position={[0.02, 0, 0]}>
        <boxGeometry args={[0.08, 1.9, 0.06]} />
        <meshStandardMaterial color="#6b442a" roughness={0.75} />
      </mesh>
      <mesh position={[0.02, 0.05, 0]}>
        <boxGeometry args={[0.08, 0.06, 2.08]} />
        <meshStandardMaterial color="#6b442a" roughness={0.75} />
      </mesh>

      {/* Cool exterior moonlight fill entering through window (no shadows) */}
      <pointLight position={[-0.4, 0.3, 0]} color="#7dd3fc" intensity={3.2} distance={5.5} />
    </group>
  );
}
