import type { HatId } from '../stageView.js';

interface HatMeshProps {
  hat: HatId;
  dimmed: boolean;
}

/**
 * 6 distinct stylised 3D hats built from lightweight primitives.
 */
export function HatMesh({ hat, dimmed }: HatMeshProps) {
  const opacity = dimmed ? 0.5 : 1;

  switch (hat) {
    case 'beanie':
      return (
        <group position={[0, 0.34, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.245, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial
              color={dimmed ? '#6b7280' : '#e63946'}
              roughness={0.85}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <torusGeometry args={[0.23, 0.045, 12, 24]} />
            <meshStandardMaterial
              color={dimmed ? '#4b5563' : '#f1faee'}
              roughness={0.9}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshStandardMaterial
              color={dimmed ? '#9ca3af' : '#f1faee'}
              roughness={0.9}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    case 'tophat':
      return (
        <group position={[0, 0.38, 0]}>
          <mesh position={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.04, 24]} />
            <meshStandardMaterial
              color="#1f2937"
              roughness={0.55}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.19, 0.3, 24]} />
            <meshStandardMaterial
              color="#1f2937"
              roughness={0.55}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.198, 0.198, 0.055, 24]} />
            <meshStandardMaterial
              color={dimmed ? '#6b7280' : '#d97706'}
              roughness={0.45}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    case 'crown':
      return (
        <group position={[0, 0.39, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.21, 0.19, 0.13, 16]} />
            <meshStandardMaterial
              color={dimmed ? '#9ca3af' : '#fbbf24'}
              metalness={0.65}
              roughness={0.28}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          {[0, 1, 2, 3, 4].map((idx) => {
            const angle = (idx / 5) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 0.18, 0.1, Math.sin(angle) * 0.18]}
                castShadow
              >
                <coneGeometry args={[0.045, 0.1, 8]} />
                <meshStandardMaterial
                  color={dimmed ? '#9ca3af' : '#f59e0b'}
                  metalness={0.65}
                  roughness={0.28}
                  transparent={dimmed}
                  opacity={opacity}
                />
              </mesh>
            );
          })}
        </group>
      );

    case 'party':
      return (
        <group position={[0, 0.36, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <coneGeometry args={[0.18, 0.34, 20]} />
            <meshStandardMaterial
              color={dimmed ? '#6b7280' : '#a855f7'}
              roughness={0.6}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial
              color={dimmed ? '#9ca3af' : '#facc15'}
              roughness={0.6}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    case 'sunhat':
      return (
        <group position={[0, 0.38, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.38, 0.39, 0.03, 28]} />
            <meshStandardMaterial
              color={dimmed ? '#9ca3af' : '#eab308'}
              roughness={0.82}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.22, 0.16, 24]} />
            <meshStandardMaterial
              color={dimmed ? '#9ca3af' : '#facc15'}
              roughness={0.82}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.225, 0.225, 0.04, 24]} />
            <meshStandardMaterial
              color={dimmed ? '#4b5563' : '#dc2626'}
              roughness={0.7}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
        </group>
      );

    case 'cap':
      return (
        <group position={[0, 0.35, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.24, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
            <meshStandardMaterial
              color={dimmed ? '#6b7280' : '#2563eb'}
              roughness={0.72}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
          {/* Forward visor */}
          <mesh position={[0, 0.02, 0.22]} rotation={[0.16, 0, 0]} castShadow>
            <boxGeometry args={[0.28, 0.03, 0.2]} />
            <meshStandardMaterial
              color={dimmed ? '#4b5563' : '#1d4ed8'}
              roughness={0.72}
              transparent={dimmed}
              opacity={opacity}
            />
          </mesh>
        </group>
      );
  }
}
