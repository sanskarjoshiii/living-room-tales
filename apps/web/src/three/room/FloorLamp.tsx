import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshStandardMaterial, PointLight } from 'three';

/**
 * Warm flickering floor lamp standing beside the sofa.
 * Per README §9, this lamp is the ONLY shadow-casting light in the scene.
 */
export function FloorLamp() {
  const lightRef = useRef<PointLight>(null);
  const shadeMatRef = useRef<MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Gentle hearth-like multi-frequency flicker
    const flicker =
      1 +
      Math.sin(t * 2.3) * 0.035 +
      Math.sin(t * 5.7 + 1.2) * 0.02 +
      Math.sin(t * 11.3 + 0.4) * 0.01;

    if (lightRef.current) {
      lightRef.current.intensity = 24 * flicker;
    }
    if (shadeMatRef.current) {
      shadeMatRef.current.emissiveIntensity = 1.05 * flicker;
    }
  });

  return (
    <group position={[-2.85, 0, -1.75]}>
      {/* Weighted brass base */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.08, 24]} />
        <meshStandardMaterial color="#9a7237" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Slender pole */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 2.2, 16]} />
        <meshStandardMaterial color="#b58945" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Warm linen shade */}
      <mesh position={[0, 2.22, 0]}>
        <cylinderGeometry args={[0.24, 0.42, 0.52, 28, 1, true]} />
        <meshStandardMaterial
          ref={shadeMatRef}
          color="#fff3d1"
          emissive="#ffae42"
          emissiveIntensity={1.05}
          roughness={0.75}
          side={2}
        />
      </mesh>

      {/* Inner warm bulb */}
      <mesh position={[0, 2.15, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#ffe4a0" />
      </mesh>

      {/* Primary shadow-casting warm point light */}
      <pointLight
        ref={lightRef}
        position={[0.25, 2.1, 0.25]}
        color="#ffb86b"
        intensity={24}
        distance={13}
        decay={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />
    </group>
  );
}
