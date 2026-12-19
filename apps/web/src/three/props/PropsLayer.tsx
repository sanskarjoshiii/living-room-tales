import { animated, useSpring } from '@react-spring/three';
import { RoundedBox } from '@react-three/drei';
import type { SandboxPropId, StagePropInstance } from '../stageView.js';
import { PROP_SLOTS } from '../room/layout.js';
import { SparkleBurst } from '../effects/SparkleBurst.js';

function PropGeometry({ propId }: { propId: SandboxPropId }) {
  switch (propId) {
    case 'old_tv':
      return (
        <group position={[0, 0.18, 0]}>
          {/* Retro 1984 wooden CRT cabinet */}
          <RoundedBox args={[0.42, 0.32, 0.3]} radius={0.03} castShadow receiveShadow>
            <meshStandardMaterial color="#7c4a27" roughness={0.68} />
          </RoundedBox>
          {/* Glowing curved CRT screen */}
          <RoundedBox args={[0.27, 0.22, 0.03]} radius={0.025} position={[-0.04, 0.01, 0.145]}>
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.75}
              roughness={0.25}
            />
          </RoundedBox>
          {/* Tuning dials */}
          <mesh position={[0.14, 0.05, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.02, 14]} />
            <meshStandardMaterial color="#d6d3d1" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0.14, -0.04, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.02, 14]} />
            <meshStandardMaterial color="#d6d3d1" metalness={0.5} roughness={0.35} />
          </mesh>
          {/* Rabbit-ear antennas */}
          <mesh position={[-0.08, 0.25, 0]} rotation={[0, 0, 0.45]}>
            <cylinderGeometry args={[0.006, 0.006, 0.26, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.08, 0.25, 0]} rotation={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.006, 0.006, 0.26, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'tea_cup':
      return (
        <group position={[0, 0.03, 0]}>
          {/* Ceramic saucer */}
          <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.13, 0.025, 24]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.35} />
          </mesh>
          {/* Chai cup */}
          <mesh position={[0, 0.095, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.075, 0.15, 24]} />
            <meshStandardMaterial color="#fde68a" roughness={0.35} />
          </mesh>
          {/* Warm masala chai surface */}
          <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.092, 20]} />
            <meshStandardMaterial color="#b45309" roughness={0.3} />
          </mesh>
          {/* Cup handle */}
          <mesh position={[0.105, 0.095, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.042, 0.013, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#fde68a" roughness={0.35} />
          </mesh>
        </group>
      );

    case 'cricket_bat':
      return (
        <group position={[0, 0.04, 0]}>
          {/* Angled willow cricket bat */}
          <group position={[-0.04, 0.18, 0]} rotation={[0.25, 0.2, -0.55]}>
            <RoundedBox args={[0.11, 0.42, 0.035]} radius={0.012} castShadow>
              <meshStandardMaterial color="#deb887" roughness={0.55} />
            </RoundedBox>
            {/* Rubber grip handle */}
            <mesh position={[0, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.22, 12]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
            </mesh>
          </group>
          {/* Red leather cricket ball */}
          <mesh position={[0.14, 0.045, 0.08]} castShadow>
            <sphereGeometry args={[0.048, 18, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.42} />
          </mesh>
        </group>
      );

    case 'radio':
      return (
        <group position={[0, 0.13, 0]}>
          <RoundedBox args={[0.34, 0.22, 0.14]} radius={0.035} castShadow>
            <meshStandardMaterial color="#9a3412" roughness={0.55} />
          </RoundedBox>
          <mesh position={[-0.06, 0, 0.072]}>
            <circleGeometry args={[0.065, 20]} />
            <meshStandardMaterial color="#fde68a" roughness={0.7} />
          </mesh>
          <mesh position={[0.09, 0.03, 0.072]}>
            <planeGeometry args={[0.1, 0.05]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );

    case 'cake':
      return (
        <group position={[0, 0.02, 0]}>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.12, 24]} />
            <meshStandardMaterial color="#fbcfe8" roughness={0.6} />
          </mesh>
          {/* Lit birthday candle */}
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.08, 10]} />
            <meshStandardMaterial color="#fef08a" />
          </mesh>
          <mesh position={[0, 0.215, 0]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshBasicMaterial color="#fb923c" />
          </mesh>
        </group>
      );

    case 'generic_memory_box':
      return (
        <group position={[0, 0.11, 0]}>
          <RoundedBox args={[0.28, 0.18, 0.22]} radius={0.025} castShadow>
            <meshStandardMaterial color="#b45309" roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.29, 0.03, 0.23]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      );
  }
}

function SpawnedProp({ item }: { item: StagePropInstance }) {
  const slot = PROP_SLOTS[item.slotIndex % PROP_SLOTS.length] ?? {
    position: [0, 0.48, 0.15] as [number, number, number],
    rotationY: 0,
  };

  const styles = useSpring({
    from: { scale: 0 },
    to: { scale: 1 },
    config: { tension: 260, friction: 14 },
  });

  return (
    <group position={slot.position} rotation={[0, slot.rotationY, 0]}>
      <animated.group scale={styles.scale}>
        <PropGeometry propId={item.propId} />
      </animated.group>
      <SparkleBurst spawnedAt={item.spawnedAt} />
    </group>
  );
}

interface PropsLayerProps {
  props: StagePropInstance[];
}

export function PropsLayer({ props }: PropsLayerProps) {
  return (
    <group>
      {props.map((item) => (
        <SpawnedProp key={item.instanceId} item={item} />
      ))}
    </group>
  );
}
