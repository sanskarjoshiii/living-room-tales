import { RoundedBox } from '@react-three/drei';
import type { StageFrame } from '../stageView.js';
import { FloorLamp } from './FloorLamp.js';
import { WinterWindow } from './WinterWindow.js';
import { PhotoFrames } from './PhotoFrames.js';

interface LivingRoomProps {
  frames: StageFrame[];
  playerCount: number;
}

/**
 * Cosy living-room stage crafted from simple Three.js primitives:
 * walls, hardwood floor, woven rug, plush sofa, floor poufs (when >5 players),
 * coffee table, TV credenza, flickering floor lamp, snowy window, and 8 photo frames.
 */
export function LivingRoom({ frames, playerCount }: LivingRoomProps) {
  return (
    <group>
      {/* Hardwood floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10.5, 9]} />
        <meshStandardMaterial color="#4a2e1d" roughness={0.78} />
      </mesh>

      {/* Back wall (behind sofa & gallery frames) */}
      <mesh position={[0, 2.6, -2.42]} receiveShadow>
        <planeGeometry args={[10.5, 5.2]} />
        <meshStandardMaterial color="#3c2a21" roughness={0.9} />
      </mesh>

      {/* Wainscoting lower wall panel */}
      <mesh position={[0, 0.58, -2.4]}>
        <boxGeometry args={[10.5, 1.16, 0.04]} />
        <meshStandardMaterial color="#2f2018" roughness={0.85} />
      </mesh>

      {/* Left wall (holds winter window) */}
      <mesh position={[-4.0, 2.6, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.5, 5.2]} />
        <meshStandardMaterial color="#36251d" roughness={0.9} />
      </mesh>

      {/* Right wall */}
      <mesh position={[4.2, 2.6, 0.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.5, 5.2]} />
        <meshStandardMaterial color="#34231b" roughness={0.9} />
      </mesh>

      {/* Layered cosy woven rug in the middle of the room */}
      <group position={[0, 0.012, 0.05]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.35, 48]} />
          <meshStandardMaterial color="#8c3b2b" roughness={0.92} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
          <circleGeometry args={[1.95, 48]} />
          <meshStandardMaterial color="#d9a05b" roughness={0.92} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
          <circleGeometry args={[1.55, 48]} />
          <meshStandardMaterial color="#6e2c20" roughness={0.92} />
        </mesh>
      </group>

      {/* Plush family sofa */}
      <group position={[0, 0, -1.38]}>
        {/* Wooden base frame */}
        <RoundedBox
          args={[3.9, 0.24, 1.05]}
          radius={0.05}
          position={[0, 0.2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#4e301d" roughness={0.75} />
        </RoundedBox>

        {/* 3 deep seat cushions */}
        {[-1.16, 0, 1.16].map((cx) => (
          <RoundedBox
            key={cx}
            args={[1.14, 0.26, 0.92]}
            radius={0.08}
            position={[cx, 0.44, 0.04]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#9c4a35" roughness={0.82} />
          </RoundedBox>
        ))}

        {/* Sofa backrest */}
        <RoundedBox
          args={[3.86, 0.86, 0.3]}
          radius={0.12}
          position={[0, 0.88, -0.38]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#8a3e2b" roughness={0.84} />
        </RoundedBox>

        {/* Left & right armrests */}
        <RoundedBox
          args={[0.28, 0.62, 1.04]}
          radius={0.1}
          position={[-1.88, 0.58, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#843a28" roughness={0.84} />
        </RoundedBox>
        <RoundedBox
          args={[0.28, 0.62, 1.04]}
          radius={0.1}
          position={[1.88, 0.58, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#843a28" roughness={0.84} />
        </RoundedBox>

        {/* Decorative mustard throw pillows on sofa ends */}
        <RoundedBox
          args={[0.36, 0.34, 0.16]}
          radius={0.07}
          position={[-1.58, 0.73, -0.06]}
          rotation={[0.1, 0.35, -0.15]}
          castShadow
        >
          <meshStandardMaterial color="#e09f3e" roughness={0.85} />
        </RoundedBox>
        <RoundedBox
          args={[0.36, 0.34, 0.16]}
          radius={0.07}
          position={[1.58, 0.73, -0.06]}
          rotation={[0.1, -0.35, 0.15]}
          castShadow
        >
          <meshStandardMaterial color="#e09f3e" roughness={0.85} />
        </RoundedBox>
      </group>

      {/* Extra cosy floor poufs when seating 6–8 players */}
      {playerCount > 5 && (
        <mesh position={[-2.45, 0.2, -0.35]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.45, 0.36, 24]} />
          <meshStandardMaterial color="#b5653b" roughness={0.85} />
        </mesh>
      )}
      {playerCount > 6 && (
        <mesh position={[2.45, 0.2, -0.35]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.45, 0.36, 24]} />
          <meshStandardMaterial color="#3d7a74" roughness={0.85} />
        </mesh>
      )}
      {playerCount > 7 && (
        <mesh position={[-2.2, 0.2, 0.85]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.45, 0.36, 24]} />
          <meshStandardMaterial color="#c98a3c" roughness={0.85} />
        </mesh>
      )}

      {/* Low wooden coffee table in front of the sofa */}
      <group position={[0, 0, 0.15]}>
        <RoundedBox
          args={[1.85, 0.09, 0.82]}
          radius={0.03}
          position={[0, 0.43, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#6b4226" roughness={0.62} />
        </RoundedBox>
        {[
          [-0.78, -0.3],
          [0.78, -0.3],
          [-0.78, 0.3],
          [0.78, 0.3],
        ].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx ?? 0, 0.2, lz ?? 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.03, 0.4, 12]} />
            <meshStandardMaterial color="#4a2c18" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Small round side table beside the sofa left arm */}
      <group position={[-2.85, 0, -1.05]}>
        <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.06, 24]} />
          <meshStandardMaterial color="#6b4226" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 0.66, 12]} />
          <meshStandardMaterial color="#4a2c18" roughness={0.75} />
        </mesh>
      </group>

      {/* Wooden TV / memory credenza along the right wall */}
      <group position={[3.45, 0, 0.05]}>
        <RoundedBox
          args={[0.82, 0.96, 2.55]}
          radius={0.04}
          position={[0, 0.5, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#5e3a22" roughness={0.68} />
        </RoundedBox>
        {/* Cabinet doors accent */}
        <mesh position={[-0.42, 0.5, -0.6]}>
          <boxGeometry args={[0.02, 0.72, 1.05]} />
          <meshStandardMaterial color="#4b2d19" roughness={0.75} />
        </mesh>
        <mesh position={[-0.42, 0.5, 0.6]}>
          <boxGeometry args={[0.02, 0.72, 1.05]} />
          <meshStandardMaterial color="#4b2d19" roughness={0.75} />
        </mesh>
      </group>

      {/* Flickering warm floor lamp (sole shadow caster) */}
      <FloorLamp />

      {/* Snowy winter window */}
      <WinterWindow />

      {/* 8 wall photo frames */}
      <PhotoFrames frames={frames} />
    </group>
  );
}
