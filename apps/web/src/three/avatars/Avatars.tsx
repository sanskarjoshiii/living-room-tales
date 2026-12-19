import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace, type Group, type Mesh } from 'three';
import type { StagePlayer } from '../stageView.js';
import { computeSeatLayout, type SeatTransform } from '../room/layout.js';
import { HatMesh } from './HatMesh.js';

function createFaceTexture(dimmed: boolean): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);

    // Warm rosy cheeks
    if (!dimmed) {
      ctx.fillStyle = 'rgba(255, 130, 130, 0.55)';
      ctx.beginPath();
      ctx.arc(32, 74, 11, 0, Math.PI * 2);
      ctx.arc(96, 74, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes
    ctx.fillStyle = dimmed ? '#4b5563' : '#1c1917';
    ctx.strokeStyle = dimmed ? '#4b5563' : '#1c1917';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    if (dimmed) {
      // Closed sleepy arcs when disconnected
      ctx.beginPath();
      ctx.arc(44, 54, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(84, 54, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(44, 52, 7.5, 0, Math.PI * 2);
      ctx.arc(84, 52, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Eye sparkles
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(46.5, 49.5, 2.5, 0, Math.PI * 2);
      ctx.arc(86.5, 49.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Friendly smile
    ctx.strokeStyle = dimmed ? '#4b5563' : '#1c1917';
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (dimmed) {
      ctx.moveTo(52, 84);
      ctx.lineTo(76, 84);
    } else {
      ctx.arc(64, 72, 16, 0.2 * Math.PI, 0.8 * Math.PI);
    }
    ctx.stroke();
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface AvatarItemProps {
  player: StagePlayer;
  seat: SeatTransform;
  seatIndex: number;
  isStoryteller: boolean;
  hasAnswered: boolean;
  answerPulse: number;
}

function AvatarItem({
  player,
  seat,
  seatIndex,
  isStoryteller,
  hasAnswered,
  answerPulse,
}: AvatarItemProps) {
  const animGroupRef = useRef<Group>(null);
  const haloRef = useRef<Mesh>(null);
  const bounceStartRef = useRef<number>(-10);
  const prevPulseRef = useRef<number>(answerPulse);

  useEffect(() => {
    if (answerPulse !== prevPulseRef.current) {
      prevPulseRef.current = answerPulse;
      bounceStartRef.current = performance.now() / 1000;
    }
  }, [answerPulse]);

  const faceTexture = useMemo(() => createFaceTexture(!player.connected), [player.connected]);

  useFrame(({ clock }) => {
    const group = animGroupRef.current;
    if (!group) return;

    const t = clock.getElapsedTime();
    const nowSec = performance.now() / 1000;
    const sinceBounce = nowSec - bounceStartRef.current;

    // Gentle idle breathing & sway (paused if disconnected)
    const idleSway = player.connected ? Math.sin(t * 1.9 + seatIndex * 1.3) * 0.035 : 0;
    const idleBob = player.connected ? Math.sin(t * 2.6 + seatIndex * 0.9) * 0.015 : -0.04;

    // Energetic damped two-hop bounce on answer
    let bounceY = 0;
    let squashXZ = 1;
    let stretchY = 1;
    if (sinceBounce >= 0 && sinceBounce < 0.75) {
      const p = sinceBounce / 0.75;
      const hop = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p * 0.65);
      bounceY = hop * 0.42;
      stretchY = 1 + hop * 0.14;
      squashXZ = 1 - hop * 0.07;
    }

    group.position.y = idleBob + bounceY;
    group.rotation.z = idleSway;
    group.scale.set(squashXZ, stretchY, squashXZ);

    if (haloRef.current && isStoryteller) {
      const pulse = 1 + Math.sin(t * 3.6) * 0.08;
      haloRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const bodyColor = player.connected ? player.color : '#6b7280';

  return (
    <group position={seat.position} rotation={[0, seat.rotationY, 0]}>
      {/* Storyteller glowing golden aura ring */}
      {isStoryteller && (
        <>
          <mesh
            ref={haloRef}
            position={[0, -0.34, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.3, 0.44, 32]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
          </mesh>
          <pointLight position={[0, 0.25, 0.35]} color="#fcd34d" intensity={4.5} distance={2.2} />
        </>
      )}

      <group ref={animGroupRef}>
        {/* Capsule body */}
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.23, 0.34, 12, 24]} />
          <meshStandardMaterial
            color={bodyColor}
            emissive={isStoryteller ? '#f59e0b' : '#000000'}
            emissiveIntensity={isStoryteller ? 0.42 : 0}
            roughness={0.48}
            metalness={0.08}
            transparent={!player.connected}
            opacity={player.connected ? 1 : 0.48}
          />
        </mesh>

        {/* Expressive face decal plane on front of upper capsule */}
        <mesh position={[0, 0.13, 0.232]}>
          <planeGeometry args={[0.28, 0.28]} />
          <meshBasicMaterial map={faceTexture} transparent />
        </mesh>

        {/* Player's chosen hat */}
        <HatMesh hat={player.hat} dimmed={!player.connected} />

        {/* Floating name & badges (remote 📱, answered ✓, storyteller ✨, offline) */}
        <Html
          position={[0, 0.82, 0]}
          center
          distanceFactor={6.5}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="flex flex-col items-center gap-0.5 select-none whitespace-nowrap">
            <div
              className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold shadow-md backdrop-blur ${
                isStoryteller
                  ? 'border-amber-300 bg-amber-400/95 text-stone-950'
                  : !player.connected
                    ? 'border-stone-600 bg-stone-800/80 text-stone-400'
                    : 'border-amber-500/30 bg-stone-950/85 text-amber-50'
              }`}
            >
              {player.remote && <span title="Remote player">📱</span>}
              <span>{player.displayName}</span>
              {isStoryteller && <span title="Storyteller">✨</span>}
              {hasAnswered && !isStoryteller && (
                <span className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[10px] font-black text-stone-950">
                  ✓
                </span>
              )}
              {!player.connected && <span className="text-[10px] uppercase">(offline)</span>}
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

interface AvatarsProps {
  players: StagePlayer[];
  storytellerId: string | null;
  answeredPlayerIds: string[];
  answerPulseByPlayer: Record<string, number>;
}

export function Avatars({
  players,
  storytellerId,
  answeredPlayerIds,
  answerPulseByPlayer,
}: AvatarsProps) {
  const seats = useMemo(() => computeSeatLayout(players.length), [players.length]);
  const answeredSet = useMemo(() => new Set(answeredPlayerIds), [answeredPlayerIds]);

  return (
    <group>
      {players.map((player, index) => {
        const seat = seats[index];
        if (!seat) return null;
        return (
          <AvatarItem
            key={player.id}
            player={player}
            seat={seat}
            seatIndex={index}
            isStoryteller={player.id === storytellerId}
            hasAnswered={answeredSet.has(player.id)}
            answerPulse={answerPulseByPlayer[player.id] ?? 0}
          />
        );
      })}
    </group>
  );
}
