import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CatmullRomCurve3, TubeGeometry, Color, InstancedMesh, Object3D, Vector3, type MeshBasicMaterial } from 'three';
import { RoundedBox } from '@react-three/drei';
import { FIREPLACE, ROOM } from './anchors.js';
import { PALETTE } from './palette.js';
import { createBarkTexture, createSoftBlobTexture, createStoneTexture } from './textures.js';
import { Fire } from './Fire.js';

const OPEN_W = FIREPLACE.openingWidth;
const OPEN_H = FIREPLACE.openingHeight;
const HEARTH_H = 0.1;
const MANTEL_Y = FIREPLACE.mantelY;
const PIER_W = 0.5;
const SURROUND_W = OPEN_W + PIER_W * 2;
const SURROUND_D = 0.34;
const BAUBLE_COUNT = 14;

/** Stone surround, mantel, firebox, logs, hearth, fender, garland, glowing floor light. */
export function Fireplace() {
  const stone = useMemo(() => {
    const t = createStoneTexture();
    t.repeat.set(1, 1);
    return t;
  }, []);
  const stoneChimney = useMemo(() => {
    const t = createStoneTexture();
    t.repeat.set(0.9, 1.2);
    return t;
  }, []);
  const bark = useMemo(() => createBarkTexture(), []);
  const blob = useMemo(() => createSoftBlobTexture(), []);
  const glowRef = useRef<MeshBasicMaterial>(null);
  const emberRef = useRef<MeshBasicMaterial>(null);

  useEffect(
    () => () => {
      stone.dispose();
      stoneChimney.dispose();
      bark.dispose();
      blob.dispose();
    },
    [stone, stoneChimney, bark, blob],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const f = 1 + Math.sin(t * 7.1) * 0.07 + Math.sin(t * 3.3 + 0.4) * 0.07 + Math.sin(t * 12.7) * 0.04;
    if (glowRef.current) glowRef.current.opacity = 0.34 * f;
    if (emberRef.current) emberRef.current.opacity = 0.75 + (f - 1) * 1.4;
  });

  const pierX = OPEN_W / 2 + PIER_W / 2;
  const lintelY = HEARTH_H + OPEN_H + 0.16;

  return (
    <group position={[FIREPLACE.position[0], 0, ROOM.backZ]}>
      {/* Hearth slab (slate) */}
      <RoundedBox args={[SURROUND_W + 0.5, HEARTH_H, 0.95]} radius={0.02} position={[0, HEARTH_H / 2, 0.475]} receiveShadow>
        <meshStandardMaterial color="#3b3a3d" roughness={0.78} />
      </RoundedBox>

      {/* Stone piers + lintel */}
      {[-pierX, pierX].map((x) => (
        <mesh key={x} position={[x, HEARTH_H + (MANTEL_Y - 0.12 - HEARTH_H) / 2, SURROUND_D / 2]} receiveShadow>
          <boxGeometry args={[PIER_W, MANTEL_Y - 0.12 - HEARTH_H, SURROUND_D]} />
          <meshStandardMaterial map={stone} roughness={0.88} />
        </mesh>
      ))}
      <mesh position={[0, lintelY, SURROUND_D / 2]} receiveShadow>
        <boxGeometry args={[OPEN_W, 0.32, SURROUND_D]} />
        <meshStandardMaterial map={stone} roughness={0.88} />
      </mesh>

      {/* Chimney breast up to the ceiling beam */}
      <mesh position={[0, MANTEL_Y + (ROOM.height - MANTEL_Y) / 2, 0.15]} receiveShadow>
        <boxGeometry args={[SURROUND_W - 0.35, ROOM.height - MANTEL_Y, 0.3]} />
        <meshStandardMaterial map={stoneChimney} roughness={0.9} />
      </mesh>

      {/* Oak mantel shelf with a lighter front lip */}
      <RoundedBox args={[SURROUND_W + 0.42, 0.12, 0.58]} radius={0.025} position={[0, MANTEL_Y - 0.06, 0.29]} receiveShadow>
        <meshStandardMaterial color={PALETTE.walnut} roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, MANTEL_Y - 0.15, 0.55]}>
        <boxGeometry args={[SURROUND_W + 0.2, 0.06, 0.06]} />
        <meshStandardMaterial color={PALETTE.walnutDark} roughness={0.6} />
      </mesh>

      {/* Firebox: sooty brick back + sides + floor */}
      <mesh position={[0, HEARTH_H + OPEN_H / 2, 0.03]}>
        <boxGeometry args={[OPEN_W, OPEN_H, 0.04]} />
        <meshStandardMaterial map={stone} color="#4a3a33" roughness={0.95} />
      </mesh>
      {[-OPEN_W / 2 + 0.01, OPEN_W / 2 - 0.01].map((x) => (
        <mesh key={x} position={[x, HEARTH_H + OPEN_H / 2, SURROUND_D / 2]}>
          <boxGeometry args={[0.03, OPEN_H, SURROUND_D]} />
          <meshStandardMaterial map={stone} color="#3a2d28" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, HEARTH_H + 0.01, SURROUND_D / 2]}>
        <boxGeometry args={[OPEN_W, 0.02, SURROUND_D]} />
        <meshStandardMaterial color="#1d1714" roughness={1} />
      </mesh>

      {/* Ember bed: additive glow plane under the logs */}
      <mesh position={[0, HEARTH_H + 0.045, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.85, 0.38]} />
        <meshBasicMaterial ref={emberRef} map={blob} color="#ff6a1a" transparent opacity={0.8} blending={AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>

      {/* Logs on iron dogs */}
      <mesh position={[0, HEARTH_H + 0.07, 0.2]} rotation={[0, 0.08, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.075, 0.82, 14]} />
        <meshStandardMaterial map={bark} emissive="#ff4d10" emissiveIntensity={0.35} roughness={0.9} />
      </mesh>
      <mesh position={[0.04, HEARTH_H + 0.16, 0.18]} rotation={[0.1, -0.2, Math.PI / 2 + 0.05]}>
        <cylinderGeometry args={[0.065, 0.07, 0.76, 14]} />
        <meshStandardMaterial map={bark} emissive="#ff4d10" emissiveIntensity={0.3} roughness={0.9} />
      </mesh>
      <mesh position={[-0.12, HEARTH_H + 0.13, 0.12]} rotation={[Math.PI / 2 - 0.22, 0.1, 0.9]}>
        <cylinderGeometry args={[0.055, 0.06, 0.6, 12]} />
        <meshStandardMaterial map={bark} emissive="#ff4d10" emissiveIntensity={0.3} roughness={0.9} />
      </mesh>

      <Fire position={[0, HEARTH_H + 0.02, 0.2]} />

      {/* Brass fender rail */}
      <group position={[0, HEARTH_H, 0.88]}>
        <mesh position={[0, 0.17, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, SURROUND_W + 0.3, 10]} />
          <meshStandardMaterial color={PALETTE.brass} metalness={0.8} roughness={0.28} />
        </mesh>
        {[-1, -0.5, 0, 0.5, 1].map((n) => (
          <mesh key={n} position={[n * (SURROUND_W / 2 + 0.1), 0.085, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.17, 8]} />
            <meshStandardMaterial color={PALETTE.brass} metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Warm glow cast on the floor in front of the hearth */}
      <mesh position={[0, 0.014, 2.0]} rotation={[-Math.PI / 2, 0, 0]} scale={[4.2, 3.4, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={glowRef} map={blob} color="#ff7a22" transparent opacity={0.34} blending={AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>

      <MantelGarland />
    </group>
  );
}

/** Pine garland swagged along the mantel front, studded with baubles. */
function MantelGarland() {
  const baubles = useRef<InstancedMesh>(null);
  const { curve, tube } = useMemo(() => {
    const half = (SURROUND_W + 0.2) / 2;
    const c = new CatmullRomCurve3([
      new Vector3(-half, MANTEL_Y - 0.2, 0.56),
      new Vector3(-half * 0.5, MANTEL_Y - 0.33, 0.58),
      new Vector3(0, MANTEL_Y - 0.2, 0.58),
      new Vector3(half * 0.5, MANTEL_Y - 0.33, 0.58),
      new Vector3(half, MANTEL_Y - 0.2, 0.56),
    ]);
    return { curve: c, tube: new TubeGeometry(c, 48, 0.055, 8, false) };
  }, []);

  useLayoutEffect(() => {
    const mesh = baubles.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const colors = ['#c0392b', '#e8b84a', '#c0392b', '#f1e3c4', '#e8b84a'];
    const color = new Color();
    for (let i = 0; i < BAUBLE_COUNT; i += 1) {
      const p = curve.getPoint((i + 0.5) / BAUBLE_COUNT);
      dummy.position.set(p.x, p.y - 0.035, p.z + 0.05);
      dummy.scale.setScalar(0.85 + (i % 3) * 0.2);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(colors[i % colors.length] ?? '#c0392b'));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [curve]);

  useEffect(() => () => tube.dispose(), [tube]);

  return (
    <group>
      <mesh geometry={tube}>
        <meshStandardMaterial color="#2c5a37" roughness={0.9} />
      </mesh>
      <instancedMesh ref={baubles} args={[undefined, undefined, BAUBLE_COUNT]}>
        <sphereGeometry args={[0.04, 12, 10]} />
        <meshStandardMaterial roughness={0.35} metalness={0.3} />
      </instancedMesh>
    </group>
  );
}
