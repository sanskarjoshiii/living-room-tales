import {
  FRAME_ANCHORS,
  PROP_SLOT_ANCHORS,
  SEAT_ANCHORS,
  SOFA,
  type SeatKind,
  type Vec3,
} from './anchors.js';

export interface SeatTransform {
  position: [number, number, number];
  rotationY: number;
  /** True for anything with a raised seat (sofa, armchair); false for floor poufs. */
  seatedOnSofa: boolean;
  kind: SeatKind;
}

/**
 * Seating for 0–8 players. Fill order: the sofa first (centred for 1–4 players),
 * then the two armchairs, then the two floor poufs. Every position derives from
 * `SEAT_ANCHORS` in anchors.ts.
 */
export function computeSeatLayout(playerCount: number): SeatTransform[] {
  const n = Math.max(0, Math.min(SEAT_ANCHORS.length, Math.trunc(playerCount)));
  const onSofa = Math.min(SOFA.seats, n);
  const seats: SeatTransform[] = [];

  for (let i = 0; i < n; i += 1) {
    const anchor = SEAT_ANCHORS[i];
    if (!anchor) continue;
    if (anchor.kind === 'sofa') {
      // Re-centre fewer-than-4 players on the couch; lean them slightly toward the middle.
      const t = i - (onSofa - 1) / 2;
      const x = t * SOFA.seatSpacing;
      seats.push({
        position: [x, anchor.position[1], anchor.position[2]],
        rotationY: -t * 0.1,
        seatedOnSofa: true,
        kind: 'sofa',
      });
    } else {
      seats.push({
        position: [anchor.position[0], anchor.position[1], anchor.position[2]],
        rotationY: anchor.rotationY,
        seatedOnSofa: anchor.kind !== 'pouf',
        kind: anchor.kind,
      });
    }
  }
  return seats;
}

/** World-space centre of a gallery frame on the back wall. */
export function getFrameWorldPosition(index: number): [number, number, number] {
  const frame = FRAME_ANCHORS[Math.max(0, Math.min(7, Math.trunc(index)))] ?? FRAME_ANCHORS[0];
  const p: Vec3 = frame?.position ?? [0, 2.3, -2.37];
  return [p[0], p[1], p[2]];
}

/** Resting spots for spawned memory props. */
export const PROP_SLOTS: ReadonlyArray<{
  position: [number, number, number];
  rotationY: number;
}> = PROP_SLOT_ANCHORS.map((s) => ({
  position: [s.position[0], s.position[1], s.position[2]] as [number, number, number],
  rotationY: s.rotationY,
}));
