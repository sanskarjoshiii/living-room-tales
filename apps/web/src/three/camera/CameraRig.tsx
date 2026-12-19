import { useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import type { CameraTarget } from '../stageView.js';
import { CAMERA_ANCHORS, frameCameraAnchor, type FixedCameraTarget } from '../room/anchors.js';

interface CameraPreset {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export function resolveCameraPreset(target: CameraTarget): CameraPreset {
  if (target.startsWith('frame:')) {
    const idx = Number(target.split(':')[1] ?? '0');
    const a = frameCameraAnchor(Number.isFinite(idx) ? idx : 0);
    return { position: [...a.position], lookAt: [...a.lookAt] };
  }
  const a = CAMERA_ANCHORS[target as FixedCameraTarget] ?? CAMERA_ANCHORS.overview;
  return { position: [...a.position], lookAt: [...a.lookAt] };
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
