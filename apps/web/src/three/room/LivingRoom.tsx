import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import type { StageFrame } from '../stageView.js';
import { FloorLamp } from './FloorLamp.js';
import { WinterWindow } from './WinterWindow.js';
import { PhotoFrames } from './PhotoFrames.js';
import {
  createPlasterWallTexture,
  createSofaFabricTexture,
  createWoodFloorTexture,
  createWovenRugTexture,
} from './textures.js';

interface LivingRoomProps {
  frames: StageFrame[];
  playerCount: number;
}

const FAIRY_LIGHTS = Array.from({ length: 21 }, (_, i) => {
  const x = -3.3 + i * 0.33;
  const sag = Math.abs(Math.sin(i * 0.52)) * 0.14;
  const y = 3.88 - sag;
  const colors = ['#ffd479', '#ffe8b6', '#ffb86c', '#ffd479'];
  return { x, y, color: colors[i % colors.length] ?? '#ffd479' };
});

/**
 * Cosy, subtly realistic Indian family living room built from lightweight primitives
 * plus procedural canvas textures (hardwood planks, plaster wall, woven sofa, rangoli rug).
 */
export function LivingRoom({ frames, playerCount }: LivingRoomProps) {
  const floorTex = useMemo(() => createWoodFloorTexture(), []);
  const wallTex = useMemo(() => createPlasterWallTexture(), []);
  const sofaTex = useMemo(() => createSofaFabricTexture(), []);
  const rugTex = useMemo(() => createWovenRugTexture(), []);

  return (
    <group>
      {/* Hardwood plank floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 9.5]} />
        <meshStandardMaterial map={floorTex} roughness={0.68} />
      </mesh>

      {/* Back wall (textured muted teal-slate plaster) */}
      <mesh position={[0, 2.6, -2.42]} receiveShadow>
        <planeGeometry args={[11, 5.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.94} />
      </mesh>

      {/* Lower wainscoting panel + cream chair rail + baseboard */}
      <mesh position={[0, 0.56, -2.4]}>
        <boxGeometry args={[11, 1.12, 0.04]} />
        <meshStandardMaterial color="#273e3e" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.14, -2.385]}>
        <boxGeometry args={[11, 0.05, 0.05]} />
        <meshStandardMaterial color="#e8dcc4" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.07, -2.385]}>
        <boxGeometry args={[11, 0.14, 0.05]} />
        <meshStandardMaterial color="#e8dcc4" roughness={0.75} />
      </mesh>

      {/* Subtle warm draped fairy lights high along the back wall */}
      {FAIRY_LIGHTS.map((bulb, i) => (
        <mesh key={i} position={[bulb.x, bulb.y, -2.34]}>
          <sphereGeometry args={[0.028, 10, 8]} />
          <meshBasicMaterial color={bulb.color} />
        </mesh>
      ))}

      {/* Left wall (holds winter window) */}
      <mesh position={[-4.0, 2.6, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.5, 5.2]} />
        <meshStandardMaterial color="#2e4646" roughness={0.94} />
      </mesh>

      {/* Right wall */}
      <mesh position={[4.2, 2.6, 0.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.5, 5.2]} />
        <meshStandardMaterial color="#2c4343" roughness={0.94} />
      </mesh>

      {/* Woven rangoli-inspired living-room rug */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0.08]}
        scale={[1.05, 0.88, 1]}
        receiveShadow
      >
        <circleGeometry args={[2.38, 64]} />
        <meshStandardMaterial map={rugTex} roughness={0.94} />
      </mesh>

      {/* Plush woven family sofa */}
      <group position={[0, 0, -1.38]}>
        {/* Wooden base frame */}
        <RoundedBox
          args={[3.9, 0.24, 1.05]}
          radius={0.05}
          position={[0, 0.2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#4e301d" roughness={0.72} />
        </RoundedBox>

        {/* 3 deep woven seat cushions (top surface y = 0.57) */}
        {[-1.16, 0, 1.16].map((cx) => (
          <RoundedBox
            key={cx}
            args={[1.14, 0.26, 0.92]}
            radius={0.08}
            position={[cx, 0.44, 0.04]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={sofaTex} roughness={0.86} />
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
          <meshStandardMaterial map={sofaTex} roughness={0.88} />
        </RoundedBox>

        {/* Left & right armrests */}
        <RoundedBox
          args={[0.28, 0.62, 1.04]}
          radius={0.1}
          position={[-1.88, 0.58, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={sofaTex} roughness={0.88} />
        </RoundedBox>
        <RoundedBox
          args={[0.28, 0.62, 1.04]}
          radius={0.1}
          position={[1.88, 0.58, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={sofaTex} roughness={0.88} />
        </RoundedBox>

        {/* Decorative throw pillows */}
        <RoundedBox
          args={[0.36, 0.34, 0.14]}
          radius={0.065}
          position={[-1.58, 0.72, -0.1]}
          rotation={[0.12, 0.35, -0.15]}
          castShadow
        >
          <meshStandardMaterial color="#d8a245" roughness={0.86} />
        </RoundedBox>
        <RoundedBox
          args={[0.36, 0.34, 0.14]}
          radius={0.065}
          position={[1.58, 0.72, -0.1]}
          rotation={[0.12, -0.35, 0.15]}
          castShadow
        >
          <meshStandardMaterial color="#2f6b69" roughness={0.86} />
        </RoundedBox>
      </group>

      {/* Extra cosy floor poufs when seating 6–8 players (top surface y = 0.38) */}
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
          <meshStandardMaterial color="#6b4226" roughness={0.58} />
        </RoundedBox>
        {[
          [-0.78, -0.3],
          [0.78, -0.3],
          [-0.78, 0.3],
          [0.78, 0.3],
        ].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx ?? 0, 0.2, lz ?? 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.03, 0.4, 12]} />
            <meshStandardMaterial color="#4a2c18" roughness={0.68} />
          </mesh>
        ))}

        {/* Small brass urli bowl with warm marigold petals tucked at back edge */}
        <group position={[-0.25, 0.48, -0.22]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.09, 0.045, 20]} />
            <meshStandardMaterial color="#c9973e" metalness={0.58} roughness={0.32} />
          </mesh>
          <mesh position={[-0.04, 0.03, 0.01]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.8} />
          </mesh>
          <mesh position={[0.03, 0.03, -0.02]}>
            <sphereGeometry args={[0.026, 10, 8]} />
            <meshStandardMaterial color="#f97316" roughness={0.8} />
          </mesh>
          <mesh position={[0.01, 0.032, 0.04]}>
            <sphereGeometry args={[0.025, 10, 8]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Terracotta potted indoor plant near the window for subtle organic life */}
      <group position={[-3.38, 0, -1.65]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.15, 0.36, 18]} />
          <meshStandardMaterial color="#a65233" roughness={0.85} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const angle = i * 2.15;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.14, 0.48 + (i % 3) * 0.14, Math.sin(angle) * 0.14]}
              rotation={[Math.sin(angle) * 0.55, angle, -Math.cos(angle) * 0.45]}
              scale={[0.48, 1.25, 0.2]}
              castShadow
            >
              <sphereGeometry args={[0.17, 10, 8]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#3a7d44' : '#4a8f54'} roughness={0.78} />
            </mesh>
          );
        })}
      </group>

      {/* Small round side table beside the sofa left arm */}
      <group position={[-2.85, 0, -1.05]}>
        <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.06, 24]} />
          <meshStandardMaterial color="#6b4226" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 0.66, 12]} />
          <meshStandardMaterial color="#4a2c18" roughness={0.72} />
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
          <meshStandardMaterial color="#5e3a22" roughness={0.64} />
        </RoundedBox>
        <mesh position={[-0.42, 0.5, -0.6]}>
          <boxGeometry args={[0.02, 0.72, 1.05]} />
          <meshStandardMaterial color="#4b2d19" roughness={0.75} />
        </mesh>
        <mesh position={[-0.42, 0.5, 0.6]}>
          <boxGeometry args={[0.02, 0.72, 1.05]} />
          <meshStandardMaterial color="#4b2d19" roughness={0.75} />
        </mesh>
      </group>

      {/* Soft burgundy curtains framing the snowy winter window */}
      <mesh position={[-3.82, 2.22, -1.3]} castShadow>
        <cylinderGeometry args={[0.11, 0.14, 2.28, 12]} />
        <meshStandardMaterial color="#7d2f3c" roughness={0.92} />
      </mesh>
      <mesh position={[-3.82, 2.22, 1.0]} castShadow>
        <cylinderGeometry args={[0.11, 0.14, 2.28, 12]} />
        <meshStandardMaterial color="#7d2f3c" roughness={0.92} />
      </mesh>

      {/* Flickering warm floor lamp (sole shadow caster) */}
      <FloorLamp />

      {/* Snowy winter window */}
      <WinterWindow />

      {/* 8 wall photo frames */}
      <PhotoFrames frames={frames} />
    </group>
  );
}
