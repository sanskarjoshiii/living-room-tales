import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stats } from '@react-three/drei';
import { RenderInfoProbe } from './RenderInfoProbe.js';
import { ACESFilmicToneMapping } from 'three';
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
          camera={{ fov: 44, near: 0.1, far: 60, position: [0.2, 2.6, 5.5] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <color attach="background" args={['#0a1224']} />
          <fog attach="fog" args={['#0e1830', 14, 34]} />

          <LivingRoom frames={view.frames} playerCount={view.players.length} />
          <Avatars
            players={view.players}
            storytellerId={view.storytellerId}
            answeredPlayerIds={view.answeredPlayerIds}
            answerPulseByPlayer={view.answerPulseByPlayer}
          />
          <PropsLayer props={view.props} />
          <CameraRig target={view.cameraTarget} />
          {import.meta.env.DEV && <RenderInfoProbe />}

          {import.meta.env.DEV && showStats && <Stats className="!left-3 !top-3" />}
        </Canvas>
      </Suspense>
    </div>
  );
}
