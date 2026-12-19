import { useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import type { CameraTarget } from '../stageView.js';
import { getFrameWorldPosition } from '../room/layout.js';

interface CameraPreset {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export function resolveCameraPreset(target: CameraTarget): CameraPreset {
  if (target.startsWith('frame:')) {
    const idx = Number(target.split(':')[1] ?? '0');
    const [fx, fy, fz] = getFrameWorldPosition(Number.isFinite(idx) ? idx : 0);
    return {
      position: [fx * 0.85, fy - 0.05, fz + 1.85],
      lookAt: [fx, fy, fz],
    };
  }

  switch (target) {
    case 'sofa':
      return {
        position: [0, 1.85, 2.05],
        lookAt: [0, 1.08, -1.25],
      };
    case 'window':
      return {
        position: [-1.15, 2.1, 1.65],
        lookAt: [-3.85, 2.2, -0.15],
      };
    case 'podium':
      return {
        position: [0, 1.45, 2.75],
        lookAt: [0, 0.9, -0.25],
      };
    case 'overview':
    default:
      return {
        position: [0.35, 2.25, 3.95],
        lookAt: [-0.08, 1.15, -0.95],
      };
  }
}

interface CameraRigProps {
  target: CameraTarget;
}

/**
 * Smooth eased camera rig (~1.2 s transitions) driven by named CameraTarget values.
 */
export function CameraRig({ target }: CameraRigProps) {
  const controlsRef = useRef<CameraControls>(null);
  const firstMountRef = useRef(true);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const preset = resolveCameraPreset(target);
    const animate = !firstMountRef.current;
    firstMountRef.current = false;

    void controls.setLookAt(
      preset.position[0],
      preset.position[1],
      preset.position[2],
      preset.lookAt[0],
      preset.lookAt[1],
      preset.lookAt[2],
      animate,
    );
  }, [target]);

  return (
    <CameraControls
      ref={controlsRef}
      smoothTime={0.45}
      minDistance={1.1}
      maxDistance={7.5}
      maxPolarAngle={Math.PI * 0.49}
      minPolarAngle={0.2}
    />
  );
}
