import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace, type Group, type Mesh } from 'three';
import type { StagePlayer } from '../stageView.js';
import type { SeatTransform } from '../room/layout.js';
import { resolveCharacterLook, type CharacterLook } from './characterLooks.js';
import { HatMesh } from './HatMesh.js';

function createFaceCanvasTexture(look: CharacterLook, dimmed: boolean): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    // Subtle rosy cheeks
    if (!dimmed) {
      const lCheek = ctx.createRadialGradient(68, 152, 4, 68, 152, 26);
      lCheek.addColorStop(0, 'rgba(235, 130, 120, 0.34)');
      lCheek.addColorStop(1, 'rgba(235, 130, 120, 0)');
      ctx.fillStyle = lCheek;
      ctx.fillRect(40, 124, 56, 56);

      const rCheek = ctx.createRadialGradient(188, 152, 4, 188, 152, 26);
      rCheek.addColorStop(0, 'rgba(235, 130, 120, 0.34)');
      rCheek.addColorStop(1, 'rgba(235, 130, 120, 0)');
      ctx.fillStyle = rCheek;
      ctx.fillRect(160, 124, 56, 56);
    }

    // Optional bindi
    if (look.bindi && !dimmed) {
      ctx.fillStyle = '#9e1f2c';
      ctx.beginPath();
      ctx.arc(128, 76, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyebrows
    ctx.strokeStyle = dimmed ? '#5c6066' : look.hairColor;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(68, 86);
    ctx.quadraticCurveTo(88, 78, 108, 85);
    ctx.moveTo(148, 85);
    ctx.quadraticCurveTo(168, 78, 188, 86);
    ctx.stroke();

    // Eyes
    if (dimmed) {
      ctx.strokeStyle = '#5c6066';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(88, 114, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(168, 114, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      for (const cx of [88, 168]) {
        // Sclera
        ctx.fillStyle = '#fbf8f3';
        ctx.beginPath();
        ctx.ellipse(cx, 114, 18, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        // Warm dark iris
        ctx.fillStyle = '#3b2416';
        ctx.beginPath();
        ctx.arc(cx, 115, 10.5, 0, Math.PI * 2);
        ctx.fill();
        // Pupil
        ctx.fillStyle = '#170f0a';
        ctx.beginPath();
        ctx.arc(cx, 115, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx + 4, 110, 3.6, 0, Math.PI * 2);
        ctx.fill();
        // Soft upper lid line
        ctx.strokeStyle = '#2d1c14';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, 115, 18, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
    }

    // Full beard / moustache framing smile
    if (look.beard === 'full' && !dimmed) {
      ctx.fillStyle = look.hairColor;
      ctx.beginPath();
      ctx.moveTo(46, 134);
      ctx.quadraticCurveTo(44, 224, 128, 240);
      ctx.quadraticCurveTo(212, 224, 210, 134);
      ctx.lineTo(186, 148);
      ctx.quadraticCurveTo(176, 168, 128, 160);
      ctx.quadraticCurveTo(80, 168, 70, 148);
      ctx.closePath();
      ctx.fill();
    } else if (look.beard === 'moustache' && !dimmed) {
      ctx.fillStyle = look.hairColor;
      ctx.beginPath();
      ctx.ellipse(110, 163, 22, 8, -0.18, 0, Math.PI * 2);
      ctx.ellipse(146, 163, 22, 8, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Friendly warm smile (bright teeth inside grin for beard look just like reference)
    if (dimmed) {
      ctx.strokeStyle = '#5c6066';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(108, 182);
      ctx.lineTo(148, 182);
      ctx.stroke();
    } else if (look.beard === 'full') {
      ctx.fillStyle = '#6f2626';
      ctx.beginPath();
      ctx.arc(128, 174, 28, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(104, 176, 48, 11);
    } else {
      ctx.strokeStyle = '#6c342b';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(128, 164, 28, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function HairMesh({ look, dimmed }: { look: CharacterLook; dimmed: boolean }) {
  const color = dimmed ? '#6b7280' : look.hairColor;
  const opacity = dimmed ? 0.55 : 1;
  const matProps = { color, roughness: 0.82, transparent: dimmed, opacity };

  switch (look.hairStyle) {
    case 'swept_beard':
      // Styled quiff / pompadour echoing the user's attached illustration
      return (
        <group>
          <mesh position={[0, 0.045, -0.025]} castShadow>
            <sphereGeometry args={[0.148, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0.01, 0.135, 0.035]} rotation={[0.15, 0.1, -0.08]} scale={[1.18, 0.62, 1.05]} castShadow>
            <sphereGeometry args={[0.105, 18, 14]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Back hair fade */}
          <mesh position={[0, -0.01, -0.055]} scale={[0.96, 1.02, 0.85]}>
            <sphereGeometry args={[0.135, 16, 14]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Subtle sculpted lower chin beard volume */}
          <mesh position={[0, -0.095, 0.05]} scale={[0.95, 0.62, 0.86]} castShadow>
            <sphereGeometry args={[0.105, 16, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );

    case 'silver_bun':
    case 'dark_bun':
      return (
        <group>
          <mesh position={[0, 0.04, -0.02]} castShadow>
            <sphereGeometry args={[0.15, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Soft side-swept hair volume */}
          <mesh position={[0, -0.01, -0.055]} scale={[1.0, 0.96, 0.82]}>
            <sphereGeometry args={[0.14, 16, 14]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Traditional neat hair bun at back */}
          <mesh position={[0, 0.01, -0.17]} castShadow>
            <sphereGeometry args={[0.072, 16, 14]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );

    case 'wavy_long':
      return (
        <group>
          <mesh position={[0, 0.042, -0.018]} castShadow>
            <sphereGeometry args={[0.152, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Left & right shoulder-draped hair locks */}
          <mesh position={[-0.125, -0.09, -0.035]} scale={[0.55, 1.35, 0.72]} castShadow>
            <sphereGeometry args={[0.11, 14, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0.125, -0.09, -0.035]} scale={[0.55, 1.35, 0.72]} castShadow>
            <sphereGeometry args={[0.11, 14, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Back hair drape */}
          <mesh position={[0, -0.1, -0.095]} scale={[1.05, 1.45, 0.58]}>
            <sphereGeometry args={[0.13, 14, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );

    case 'short_grey':
    case 'side_part':
    case 'neat_short':
      return (
        <group>
          <mesh position={[0, 0.042, -0.02]} castShadow>
            <sphereGeometry args={[0.148, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[-0.025, 0.11, 0.03]} scale={[1.08, 0.45, 0.92]} rotation={[0.1, 0, 0.12]}>
            <sphereGeometry args={[0.1, 14, 10]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -0.015, -0.055]} scale={[0.96, 0.92, 0.8]}>
            <sphereGeometry args={[0.135, 14, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
  }
}

interface SeatedHumanProps {
  player: StagePlayer;
  seat: SeatTransform;
  seatIndex: number;
  isStoryteller: boolean;
  hasAnswered: boolean;
  answerPulse: number;
}

/**
 * Subtle, warm seated human character crafted from layered Three.js primitives:
 * seated legs & shoes resting toward the floor, layered open overshirt over inner tee,
 * articulated arms with rolled sleeves & thumbs-up answer reaction, sculpted ears/nose/hair,
 * and expressive blinking eyes.
 */
export function SeatedHuman({
  player,
  seat,
  seatIndex,
  isStoryteller,
  hasAnswered,
  answerPulse,
}: SeatedHumanProps) {
  const torsoRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const haloRef = useRef<Mesh>(null);
  const bounceStartRef = useRef<number>(-10);
  const prevPulseRef = useRef<number>(answerPulse);

  useEffect(() => {
    if (answerPulse !== prevPulseRef.current) {
      prevPulseRef.current = answerPulse;
      bounceStartRef.current = performance.now() / 1000;
    }
  }, [answerPulse]);

  const look = useMemo(
    () => resolveCharacterLook(player.id, player.color),
    [player.id, player.color],
  );
  const faceTexture = useMemo(
    () => createFaceCanvasTexture(look, !player.connected),
    [look, player.connected],
  );

  useFrame(({ clock }) => {
    const torso = torsoRef.current;
    const head = headRef.current;
    const leftArm = leftArmRef.current;
    const rightArm = rightArmRef.current;
    if (!torso || !head || !leftArm || !rightArm) return;

    const t = clock.getElapsedTime();
    const nowSec = performance.now() / 1000;
    const sinceBounce = nowSec - bounceStartRef.current;
    const celebrating = sinceBounce >= 0 && sinceBounce < 1.35;
    const celebrateStrength = celebrating
      ? Math.sin(Math.min(1, sinceBounce / 1.35) * Math.PI)
      : 0;

    if (!player.connected) {
      torso.rotation.x = 0.14;
      torso.rotation.z = 0;
      torso.position.y = 0.12;
      head.rotation.x = 0.12;
      head.rotation.y = 0;
      leftArm.rotation.set(0.35, 0, -0.05);
      rightArm.rotation.set(0.35, 0, 0.05);
      return;
    }

    // Subtle organic breathing & slight natural lean
    const breathe = Math.sin(t * 1.8 + seatIndex * 1.4);
    const sway = Math.sin(t * 0.9 + seatIndex * 2.1);

    const bounceLift = celebrating
      ? Math.abs(Math.sin((sinceBounce / 1.35) * Math.PI * 2)) * 0.045 * celebrateStrength
      : 0;

    torso.position.y = 0.14 + breathe * 0.008 + bounceLift;
    torso.rotation.x = -0.03 + breathe * 0.012 + (isStoryteller ? 0.04 : 0);
    torso.rotation.z = sway * 0.022;

    // Subtle natural head tilt / glance
    head.rotation.y = Math.sin(t * 0.65 + seatIndex * 1.7) * 0.11;
    head.rotation.x = Math.sin(t * 0.8 + seatIndex) * 0.035 - celebrateStrength * 0.06;

    // Arms: relaxed on lap, warm gesture when storyteller, happy thumbs-up raise when answering!
    if (celebrating) {
      // Friendly double thumbs-up / raised cheer (echoing user's reference pose!)
      leftArm.rotation.x = -1.45 * celebrateStrength + 0.35 * (1 - celebrateStrength);
      leftArm.rotation.z = 0.22 * celebrateStrength;
      rightArm.rotation.x = -1.45 * celebrateStrength + 0.35 * (1 - celebrateStrength);
      rightArm.rotation.z = -0.22 * celebrateStrength;
    } else if (isStoryteller) {
      leftArm.rotation.x = 0.3;
      leftArm.rotation.z = -0.06;
      rightArm.rotation.x = -0.55 + Math.sin(t * 2.5) * 0.14;
      rightArm.rotation.z = -0.18 + Math.cos(t * 1.9) * 0.06;
    } else {
      leftArm.rotation.x = 0.42 + breathe * 0.02;
      leftArm.rotation.z = -0.06;
      rightArm.rotation.x = 0.42 + breathe * 0.02;
      rightArm.rotation.z = 0.06;
    }

    if (haloRef.current && isStoryteller) {
      const pulse = 1 + Math.sin(t * 3.4) * 0.07;
      haloRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const dimmed = !player.connected;
  const opacity = dimmed ? 0.48 : 1;
  const skinColor = dimmed ? '#8c929c' : look.skin;
  const shirtColor = dimmed ? '#6b7280' : look.shirtColor;
  const innerColor = dimmed ? '#9ca3af' : look.innerShirtColor;
  const pantsColor = dimmed ? '#4b5563' : look.pantsColor;
  const shoeColor = dimmed ? '#374151' : look.shoeColor;

  const shinDrop = seat.seatedOnSofa ? 0.48 : 0.3;
  const kneeY = seat.seatedOnSofa ? -0.2 : -0.11;
  const footY = seat.seatedOnSofa ? -0.52 : -0.33;

  return (
    <group position={seat.position} rotation={[0, seat.rotationY, 0]}>
      {/* Storyteller warm golden aura ring on seat */}
      {isStoryteller && (
        <>
          <mesh ref={haloRef} position={[0, 0.015, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 0.44, 32]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.82} />
          </mesh>
          <pointLight position={[0, 0.65, 0.45]} color="#fcd34d" intensity={3.8} distance={2.4} />
        </>
      )}

      {/* === LOWER BODY (seated pelvis, thighs, bent shins & shoes) === */}
      <group>
        {/* Pelvis / hips resting cleanly on cushion */}
        <RoundedBox args={[0.3, 0.14, 0.24]} radius={0.055} position={[0, 0.07, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={pantsColor} roughness={0.84} transparent={dimmed} opacity={opacity} />
        </RoundedBox>

        {/* Left & Right Thighs resting forward over cushion */}
        {[-0.095, 0.095].map((lx, idx) => (
          <group key={idx} position={[lx, 0.075, 0.03]} rotation={[0, idx === 0 ? 0.08 : -0.08, 0]}>
            <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <capsuleGeometry args={[0.068, 0.24, 8, 16]} />
              <meshStandardMaterial color={pantsColor} roughness={0.84} transparent={dimmed} opacity={opacity} />
            </mesh>

            {/* Lower shin dropping to the floor/rug */}
            <mesh position={[0, kneeY, 0.34]} castShadow receiveShadow>
              <capsuleGeometry args={[0.058, Math.max(0.14, shinDrop - 0.14), 8, 14]} />
              <meshStandardMaterial color={pantsColor} roughness={0.85} transparent={dimmed} opacity={opacity} />
            </mesh>

            {/* Casual shoe resting gently on the floor */}
            <RoundedBox
              args={[0.1, 0.075, 0.18]}
              radius={0.03}
              position={[0, footY, 0.39]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color={shoeColor} roughness={0.72} transparent={dimmed} opacity={opacity} />
            </RoundedBox>
          </group>
        ))}
      </group>

      {/* === UPPER BODY (pivots from hips for subtle breathing & reactions) === */}
      <group ref={torsoRef} position={[0, 0.14, 0]}>
        {/* Core inner tee / kurta front */}
        <RoundedBox
          args={[0.29 * look.shoulderScale, 0.42, 0.2]}
          radius={0.07}
          position={[0, 0.22, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={innerColor}
            roughness={0.82}
            transparent={dimmed}
            opacity={opacity}
          />
        </RoundedBox>

        {/* Subtle layered open overshirt / jacket panels (left, right, back) */}
        <RoundedBox
          args={[0.125 * look.shoulderScale, 0.44, 0.215]}
          radius={0.04}
          position={[-0.105 * look.shoulderScale, 0.22, 0.005]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={shirtColor}
            emissive={isStoryteller ? '#d97706' : '#000000'}
            emissiveIntensity={isStoryteller ? 0.22 : 0}
            roughness={0.78}
            transparent={dimmed}
            opacity={opacity}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.125 * look.shoulderScale, 0.44, 0.215]}
          radius={0.04}
          position={[0.105 * look.shoulderScale, 0.22, 0.005]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={shirtColor}
            emissive={isStoryteller ? '#d97706' : '#000000'}
            emissiveIntensity={isStoryteller ? 0.22 : 0}
            roughness={0.78}
            transparent={dimmed}
            opacity={opacity}
          />
        </RoundedBox>
        {/* Back shirt panel */}
        <RoundedBox
          args={[0.31 * look.shoulderScale, 0.43, 0.1]}
          radius={0.04}
          position={[0, 0.22, -0.065]}
          castShadow
        >
          <meshStandardMaterial color={shirtColor} roughness={0.78} transparent={dimmed} opacity={opacity} />
        </RoundedBox>
        {/* Soft collar accents */}
        <mesh position={[-0.06, 0.435, 0.085]} rotation={[0.45, 0.3, -0.35]}>
          <boxGeometry args={[0.075, 0.05, 0.025]} />
          <meshStandardMaterial color={shirtColor} roughness={0.75} transparent={dimmed} opacity={opacity} />
        </mesh>
        <mesh position={[0.06, 0.435, 0.085]} rotation={[0.45, -0.3, 0.35]}>
          <boxGeometry args={[0.075, 0.05, 0.025]} />
          <meshStandardMaterial color={shirtColor} roughness={0.75} transparent={dimmed} opacity={opacity} />
        </mesh>

        {/* === LEFT ARM (shoulder pivot) === */}
        <group ref={leftArmRef} position={[-0.195 * look.shoulderScale, 0.38, 0.01]}>
          {/* Rolled overshirt sleeve */}
          <mesh position={[0, -0.1, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.12, 8, 12]} />
            <meshStandardMaterial color={shirtColor} roughness={0.78} transparent={dimmed} opacity={opacity} />
          </mesh>
          {/* Forearm skin */}
          <mesh position={[0.02, -0.22, 0.08]} rotation={[-0.82, 0, 0.1]} castShadow>
            <capsuleGeometry args={[0.042, 0.14, 8, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
          </mesh>
          {/* Hand + tiny thumb */}
          <group position={[0.03, -0.28, 0.17]}>
            <mesh castShadow>
              <sphereGeometry args={[0.046, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
            </mesh>
            <mesh position={[0.03, 0.035, 0.01]} rotation={[0, 0, -0.4]}>
              <capsuleGeometry args={[0.014, 0.032, 6, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
            </mesh>
          </group>
        </group>

        {/* === RIGHT ARM (shoulder pivot) === */}
        <group ref={rightArmRef} position={[0.195 * look.shoulderScale, 0.38, 0.01]}>
          <mesh position={[0, -0.1, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.12, 8, 12]} />
            <meshStandardMaterial color={shirtColor} roughness={0.78} transparent={dimmed} opacity={opacity} />
          </mesh>
          <mesh position={[-0.02, -0.22, 0.08]} rotation={[-0.82, 0, -0.1]} castShadow>
            <capsuleGeometry args={[0.042, 0.14, 8, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
          </mesh>
          <group position={[-0.03, -0.28, 0.17]}>
            <mesh castShadow>
              <sphereGeometry args={[0.046, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
            </mesh>
            <mesh position={[-0.03, 0.035, 0.01]} rotation={[0, 0, 0.4]}>
              <capsuleGeometry args={[0.014, 0.032, 6, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
            </mesh>
          </group>
        </group>

        {/* === NECK & SCULPTED HEAD === */}
        <mesh position={[0, 0.46, 0.01]} castShadow>
          <cylinderGeometry args={[0.048, 0.056, 0.1, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
        </mesh>

        <group ref={headRef} position={[0, 0.62, 0.02]} scale={look.headScale}>
          {/* Sculpted slightly oval human head */}
          <mesh scale={[0.92, 1.05, 0.94]} castShadow receiveShadow>
            <sphereGeometry args={[0.145, 28, 22]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} transparent={dimmed} opacity={opacity} />
          </mesh>

          {/* Left & Right Ears */}
          <mesh position={[-0.132, -0.005, -0.01]} scale={[0.55, 0.9, 0.65]}>
            <sphereGeometry args={[0.042, 12, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
          </mesh>
          <mesh position={[0.132, -0.005, -0.01]} scale={[0.55, 0.9, 0.65]}>
            <sphereGeometry args={[0.042, 12, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} transparent={dimmed} opacity={opacity} />
          </mesh>

          {/* Subtle nose */}
          <mesh position={[0, -0.008, 0.142]} scale={[0.85, 1.05, 0.9]}>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.58} transparent={dimmed} opacity={opacity} />
          </mesh>

          {/* High-res expressive face texture curved close on front */}
          <mesh position={[0, -0.002, 0.128]}>
            <planeGeometry args={[0.195, 0.195]} />
            <meshBasicMaterial map={faceTexture} transparent depthWrite={false} />
          </mesh>

          {/* Optional subtle round glasses for Aaji / Baba */}
          {look.glasses && !dimmed && (
            <group position={[0, 0.012, 0.146]}>
              <mesh position={[-0.042, 0, 0]}>
                <torusGeometry args={[0.032, 0.004, 10, 22]} />
                <meshStandardMaterial color="#3b2f28" metalness={0.65} roughness={0.3} />
              </mesh>
              <mesh position={[0.042, 0, 0]}>
                <torusGeometry args={[0.032, 0.004, 10, 22]} />
                <meshStandardMaterial color="#3b2f28" metalness={0.65} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.004, 0]}>
                <boxGeometry args={[0.022, 0.005, 0.005]} />
                <meshStandardMaterial color="#3b2f28" metalness={0.65} roughness={0.3} />
              </mesh>
            </group>
          )}

          {/* Natural sculpted hairstyle */}
          <HairMesh look={look} dimmed={dimmed} />

          {/* Optional hat sitting cleanly on top */}
          <HatMesh hat={player.hat} dimmed={dimmed} />
        </group>

        {/* Compact floating player name pill above head */}
        <Html
          position={[0, 0.98, 0.02]}
          center
          distanceFactor={6.2}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="flex flex-col items-center select-none whitespace-nowrap">
            <div
              className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-md backdrop-blur ${
                isStoryteller
                  ? 'border-amber-300 bg-amber-400/95 text-stone-950'
                  : dimmed
                    ? 'border-stone-600 bg-stone-800/80 text-stone-400'
                    : 'border-amber-500/25 bg-stone-950/80 text-amber-50'
              }`}
            >
              {player.remote && <span title="Remote player">📱</span>}
              <span>{player.displayName}</span>
              {isStoryteller && <span title="Storyteller">✨</span>}
              {hasAnswered && !isStoryteller && (
                <span className="ml-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-400 text-[9px] font-black text-stone-950">
                  ✓
                </span>
              )}
              {dimmed && <span className="text-[9px] uppercase">(offline)</span>}
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}
