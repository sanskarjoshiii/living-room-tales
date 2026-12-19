import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, type SpriteMaterial, type PointLight } from 'three';
import { LAMP } from './anchors.js';
import { PALETTE } from './palette.js';
import { createSoftBlobTexture } from './textures.js';

/**
 * Warm light for the KayKit standing lamp (the mesh itself is in RoomLayout). Per README §9
 * this is the ONLY shadow-casting light; the lamp mesh is rendered in a non-casting batch so
 * its own shade never blocks the bulb sitting inside it.
 */
export function FloorLamp() {
  const lightRef = useRef<PointLight>(null);
  const haloRef = useRef<SpriteMaterial>(null);
  const tex = useMemo(() => createSoftBlobTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const flicker = 1 + Math.sin(t * 2.3) * 0.03 + Math.sin(t * 5.7 + 1.2) * 0.018 + Math.sin(t * 11.3) * 0.008;
    if (lightRef.current) lightRef.current.intensity = 13 * flicker;
    if (haloRef.current) haloRef.current.opacity = 0.5 * flicker;
  });

  const [x, y, z] = LAMP.bulb;
  return (
    <group position={[x, y, z]}>
      <pointLight
        ref={lightRef}
        color={PALETTE.lampWarm}
        intensity={13}
        distance={13}
        decay={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0006}
      />
      <sprite scale={[1.5, 1.5, 1]}>
        <spriteMaterial ref={haloRef} map={tex} color="#ffb45c" transparent opacity={0.5} blending={AdditiveBlending} depthWrite={false} fog={false} />
      </sprite>
    </group>
  );
}
