import { useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { StageFrame } from '../stageView.js';
import { getFrameWorldPosition } from './layout.js';

function createMemoryPhotoTexture(frame: StageFrame): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const [skyTop, skyMid, ground] = frame.palette;

    // Warm cream Polaroid mat border
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(0, 0, 256, 192);

    // Sky gradient inside photo area
    const grad = ctx.createLinearGradient(0, 14, 0, 140);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyMid);
    ctx.fillStyle = grad;
    ctx.fillRect(14, 14, 228, 126);

    // Warm sun / memory glow circle
    ctx.fillStyle = 'rgba(255, 244, 205, 0.78)';
    ctx.beginPath();
    ctx.arc(182, 54, 22, 0, Math.PI * 2);
    ctx.fill();

    // Rolling horizon / courtyard ground
    ctx.fillStyle = ground;
    ctx.beginPath();
    ctx.moveTo(14, 112);
    ctx.quadraticCurveTo(90, 92, 160, 110);
    ctx.quadraticCurveTo(205, 120, 242, 102);
    ctx.lineTo(242, 140);
    ctx.lineTo(14, 140);
    ctx.closePath();
    ctx.fill();

    // Little cosy home / memory silhouette
    ctx.fillStyle = 'rgba(42, 24, 16, 0.78)';
    ctx.fillRect(68, 86, 46, 30);
    ctx.beginPath();
    ctx.moveTo(60, 88);
    ctx.lineTo(91, 66);
    ctx.lineTo(122, 88);
    ctx.closePath();
    ctx.fill();

    // Lit window inside silhouette
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(85, 95, 12, 12);

    // Caption & year stamp on bottom Polaroid strip
    ctx.fillStyle = '#3b281c';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(frame.title, 16, 164);

    ctx.fillStyle = '#9a6b47';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(frame.yearLabel, 198, 164);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface SingleFrameProps {
  frame: StageFrame;
}

function SingleFrame({ frame }: SingleFrameProps) {
  const pos = getFrameWorldPosition(frame.index);
  const photoTexture = useMemo(() => createMemoryPhotoTexture(frame), [frame]);

  return (
    <group position={pos}>
      {/* Brass gallery picture sconce at top */}
      <mesh position={[0, 0.43, 0.07]}>
        <boxGeometry args={[0.26, 0.04, 0.09]} />
        <meshStandardMaterial
          color="#c2954e"
          emissive={frame.lit ? '#ffb74d' : '#000000'}
          emissiveIntensity={frame.lit ? 0.9 : 0}
          metalness={0.6}
          roughness={0.35}
        />
      </mesh>

      {/* Outer carved walnut frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.7, 0.06]} />
        <meshStandardMaterial color={frame.lit ? '#6e472b' : '#432b1b'} roughness={0.65} />
      </mesh>

      {/* Inner photo canvas: dark until revealed, then glowing with the family photo */}
      {frame.lit ? (
        <mesh position={[0, 0, 0.033]}>
          <planeGeometry args={[0.8, 0.58]} />
          <meshStandardMaterial
            map={photoTexture}
            emissive="#fff3d6"
            emissiveMap={photoTexture}
            emissiveIntensity={0.38}
            roughness={0.45}
          />
        </mesh>
      ) : (
        <mesh position={[0, 0, 0.033]}>
          <planeGeometry args={[0.8, 0.58]} />
          <meshStandardMaterial color="#1f1916" roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}

interface PhotoFramesProps {
  frames: StageFrame[];
}

export function PhotoFrames({ frames }: PhotoFramesProps) {
  return (
    <group>
      {frames.map((frame) => (
        <SingleFrame key={frame.index} frame={frame} />
      ))}
    </group>
  );
}
