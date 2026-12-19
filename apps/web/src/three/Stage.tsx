import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stats } from '@react-three/drei';
import type { StageView } from './stageView.js';
import { LivingRoom } from './room/LivingRoom.js';
import { Avatars } from './avatars/Avatars.js';
import { PropsLayer } from './props/PropsLayer.js';
import { CameraRig } from './camera/CameraRig.js';

interface StageProps {
  view: StageView;
  showStats?: boolean;
}

/**
 * WebGL2 3D Stage component.
 * Reads ONLY from `StageView`, caps DPR at 1.5, and uses a single shadow-casting
 * lamp pointLight per README §9 performance targets.
 */
export function Stage({ view, showStats = false }: StageProps) {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-stone-950">
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-amber-200">
            Warming up the living room…
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: 46, near: 0.1, far: 35, position: [0.35, 2.45, 4.15] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#18110e']} />
          <fog attach="fog" args={['#18110e', 7.5, 16]} />

          {/* Soft warm ambient + hemisphere fill (non-shadow-casting) */}
          <ambientLight color="#ffe3c2" intensity={0.42} />
          <hemisphereLight args={['#ffd6a5', '#2b1b14', 0.55]} />
          <directionalLight position={[3, 4.5, 3.5]} color="#ffd8a8" intensity={0.45} />

          <LivingRoom frames={view.frames} playerCount={view.players.length} />
          <Avatars
            players={view.players}
            storytellerId={view.storytellerId}
            answeredPlayerIds={view.answeredPlayerIds}
            answerPulseByPlayer={view.answerPulseByPlayer}
          />
          <PropsLayer props={view.props} />
          <CameraRig target={view.cameraTarget} />

          {import.meta.env.DEV && showStats && <Stats className="!left-3 !top-3" />}
        </Canvas>
      </Suspense>
    </div>
  );
}
