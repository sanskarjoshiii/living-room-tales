import { useEffect, useMemo } from 'react';
import { DoubleSide, ExtrudeGeometry, Path, Shape } from 'three';
import { RoundedBox } from '@react-three/drei';
import { ROOM, WINDOW } from './anchors.js';
import { createPlasterWallTexture, createWoodFloorTexture } from './textures.js';
import { PALETTE } from './palette.js';
import { BoxBatch, type BoxSpec } from './BoxBatch.js';

const W = ROOM.halfWidth * 2;
const DEPTH = ROOM.frontZ - ROOM.backZ;
const WALL_T = 0.14;

/** The back wall is one extruded slab with the window opening cut out of it. */
function useBackWallGeometry(): ExtrudeGeometry {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-ROOM.halfWidth, 0);
    shape.lineTo(ROOM.halfWidth, 0);
    shape.lineTo(ROOM.halfWidth, ROOM.height);
    shape.lineTo(-ROOM.halfWidth, ROOM.height);
    shape.closePath();

    const hole = new Path();
    const x0 = WINDOW.position[0] - WINDOW.width / 2;
    const x1 = WINDOW.position[0] + WINDOW.width / 2;
    const y0 = WINDOW.position[1] - WINDOW.height / 2;
    const y1 = WINDOW.position[1] + WINDOW.height / 2;
    hole.moveTo(x0, y0);
    hole.lineTo(x0, y1);
    hole.lineTo(x1, y1);
    hole.lineTo(x1, y0);
    hole.closePath();
    shape.holes.push(hole);

    return new ExtrudeGeometry(shape, { depth: WALL_T, bevelEnabled: false });
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

const WAINSCOT_BOXES: BoxSpec[] = (() => {
  const z = ROOM.backZ + 0.03;
  const boxes: BoxSpec[] = [
    { position: [0, 0.9, z], size: [W, 0.12, 0.05], color: PALETTE.trim },
    { position: [0, 0.07, z], size: [W, 0.14, 0.06], color: PALETTE.trim },
    { position: [0, 0.48, z - 0.005], size: [W, 0.78, 0.04], color: PALETTE.wainscot },
  ];
  for (let x = -4.4; x <= 4.4; x += 0.92) {
    if (x > 2.3 && x < 4.6) continue; // hearth zone
    boxes.push({ position: [x, 0.48, z + 0.025], size: [0.7, 0.58, 0.02], color: PALETTE.wainscotRaised });
  }
  return boxes;
})();

function Wainscot() {
  return <BoxBatch boxes={WAINSCOT_BOXES} />;
}

/** Dark beamed ceiling + crown moulding so orbiting the camera never exposes a void. */
function Ceiling() {
  return (
    <group>
      <mesh position={[0, ROOM.height, ROOM.backZ + DEPTH / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, DEPTH]} />
        <meshStandardMaterial color={PALETTE.ceiling} roughness={0.95} />
      </mesh>
      {[-0.6, 1.8, 4.2].map((z) => (
        <RoundedBox key={z} args={[W, 0.22, 0.26]} radius={0.02} position={[0, ROOM.height - 0.11, z]}>
          <meshStandardMaterial color={PALETTE.beam} roughness={0.7} />
        </RoundedBox>
      ))}
      <mesh position={[0, ROOM.height - 0.07, ROOM.backZ + 0.06]}>
        <boxGeometry args={[W, 0.14, 0.12]} />
        <meshStandardMaterial color={PALETTE.trim} roughness={0.6} />
      </mesh>
    </group>
  );
}

export function Shell() {
  const floorTex = useMemo(() => {
    const t = createWoodFloorTexture();
    t.repeat.set(W / 2, DEPTH / 2);
    return t;
  }, []);
  const wallTex = useMemo(() => {
    const t = createPlasterWallTexture(PALETTE.plaster);
    t.repeat.set(0.5, 0.5); // ExtrudeGeometry UVs are in metres; one tile = 2 m
    return t;
  }, []);
  const sideWallTex = useMemo(() => {
    const t = createPlasterWallTexture(PALETTE.plaster);
    t.repeat.set(DEPTH / 2, ROOM.height / 2);
    return t;
  }, []);
  const backWall = useBackWallGeometry();

  useEffect(
    () => () => {
      floorTex.dispose();
      wallTex.dispose();
      sideWallTex.dispose();
    },
    [floorTex, wallTex, sideWallTex],
  );

  const midZ = ROOM.backZ + DEPTH / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, midZ]} receiveShadow>
        <planeGeometry args={[W, DEPTH]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} />
      </mesh>

      {/* Back wall: extruded backward so its inner face sits exactly at backZ */}
      <mesh geometry={backWall} position={[0, 0, ROOM.backZ - WALL_T]} receiveShadow>
        <meshStandardMaterial map={wallTex} roughness={0.93} side={DoubleSide} />
      </mesh>

      <mesh position={[-ROOM.halfWidth, ROOM.height / 2, midZ]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[DEPTH, ROOM.height]} />
        <meshStandardMaterial map={sideWallTex} roughness={0.93} />
      </mesh>
      <mesh position={[ROOM.halfWidth, ROOM.height / 2, midZ]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[DEPTH, ROOM.height]} />
        <meshStandardMaterial map={sideWallTex} roughness={0.93} />
      </mesh>
      {/* Front wall: single-sided, so it is invisible from outside and never blocks the camera */}
      <mesh position={[0, ROOM.height / 2, ROOM.frontZ]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[W, ROOM.height]} />
        <meshStandardMaterial map={sideWallTex} roughness={0.93} />
      </mesh>

      <Wainscot />
      <Ceiling />
    </group>
  );
}
