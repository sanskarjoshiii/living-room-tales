import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Object3D } from 'three';
import { TREE } from './anchors.js';
import { findModel, useKit } from './assets/kit.js';
import { place, StaticBatch, type Placement } from './assets/StaticBatch.js';

const R = TREE.trackRadius;
const TRACK_SCALE = 1.5;
const TRAIN_SCALE = 1.2;
/** Distance covered per second along the circle (m/s). */
const SPEED = 0.36;

/**
 * Kenney's rail bend is a quarter circle (centre-line radius 0.75) whose arc centre sits at
 * the model-space corner (-0.5, -0.5) and which sweeps the +x/+z quadrant. Four bends, each
 * rotated 90° about the tree, close a ring of radius 0.75 × TRACK_SCALE = TREE.trackRadius.
 */
const TRACK: readonly Placement[] = [0, 1, 2, 3].map((k) => {
  const phi = k * (Math.PI / 2);
  const lx = -0.5 * TRACK_SCALE;
  const lz = -0.5 * TRACK_SCALE;
  // rotate the local arc-centre offset by phi about Y, then place so the arc centre = tree centre
  const rx = lx * Math.cos(phi) + lz * Math.sin(phi);
  const rz = -lx * Math.sin(phi) + lz * Math.cos(phi);
  return place('holiday', 'trainset-rail-bend', {
    position: [TREE.position[0] - rx, 0, TREE.position[2] - rz],
    rotation: [0, phi, 0],
    scale: TRACK_SCALE,
    tint: '#8b7a6a',
  });
});

interface Car {
  model: 'train-locomotive' | 'train-tender' | 'train-wagon' | 'train-wagon-short';
  /** Length of the car along the track (metres, at TRAIN_SCALE). */
  length: number;
}

const CARS: readonly Car[] = [
  { model: 'train-locomotive', length: 0.67 * TRAIN_SCALE },
  { model: 'train-tender', length: 0.35 * TRAIN_SCALE },
  { model: 'train-wagon', length: 0.72 * TRAIN_SCALE },
  { model: 'train-wagon-short', length: 0.55 * TRAIN_SCALE },
];
const GAP = 0.07;

/** Static rails (batched) + a locomotive and three wagons that loop round the tree forever. */
export function ToyTrain() {
  const kit = useKit('holiday');
  const refs = useRef<(Group | null)[]>([]);

  const cars = useMemo(
    () =>
      CARS.map((car) => {
        const clone = findModel(kit, car.model).clone(true);
        clone.scale.setScalar(TRAIN_SCALE);
        return { ...car, object: clone as Object3D };
      }),
    [kit],
  );

  // arc-length offset of each car's centre behind the locomotive's centre
  const offsets = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    cars.forEach((c, i) => {
      if (i === 0) out.push(0);
      else {
        const prev = cars[i - 1];
        acc += (prev?.length ?? 0) / 2 + GAP + c.length / 2;
        out.push(acc);
      }
    });
    return out;
  }, [cars]);

  useEffect(
    () => () => {
      refs.current = [];
    },
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    cars.forEach((car, i) => {
      const g = refs.current[i];
      if (!g) return;
      const s = SPEED * t - (offsets[i] ?? 0);
      const theta = s / R; // arc length → angle
      // Heading is tangent to the circle (counter-clockwise seen from above)
      g.position.set(Math.cos(theta) * R, 0.02, -Math.sin(theta) * R);
      g.rotation.y = theta + Math.PI / 2;
    });
  });

  return (
    <group position={[TREE.position[0], 0, TREE.position[2]]}>
      {cars.map((car, i) => (
        <group
          key={car.model}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <primitive object={car.object} />
        </group>
      ))}
    </group>
  );
}

/** Rails are static, so they ride in the main batch via this exported list. */
export const TRAIN_TRACK_PLACEMENTS = TRACK;

export function TrainTrack() {
  return <StaticBatch placements={TRACK} castShadow={false} />;
}
