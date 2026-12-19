/**
 * Named anchor points of the living room — the ONE place where "where things go" lives.
 * Pure data (no three.js imports) so the game logic, camera rig, avatars and tests all
 * agree on the same coordinates. World units are metres-ish; +x right, +y up, +z toward
 * the camera. The back wall is the plane z = ROOM.backZ.
 */

export type Vec3 = readonly [number, number, number];

export const ROOM = {
  halfWidth: 4.8,
  backZ: -2.42,
  frontZ: 6.2,
  height: 4.2,
} as const;

// ───────────────────────────── Seats ─────────────────────────────

export type SeatKind = 'sofa' | 'armchair' | 'pouf';

export interface SeatAnchor {
  name: `seat_${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;
  kind: SeatKind;
  /** Point on the seat surface a seated avatar's pelvis rests on. */
  position: Vec3;
  rotationY: number;
}

export const SOFA = {
  /** Centre of the couch footprint; its back is flush with the wall. */
  position: [0, 0, -1.55] as Vec3,
  scale: 1.15,
  seatY: 0.63,
  seatZ: -1.42,
  /** Distance between neighbouring sofa seats. */
  seatSpacing: 0.78,
  /** How many people the couch seats. */
  seats: 4,
} as const;

const SOFA_SEAT_X = [-1.5, -0.5, 0.5, 1.5].map((n) => n * SOFA.seatSpacing);

/** Fill order: 4 on the sofa, 2 armchairs, 2 floor poufs. */
export const SEAT_ANCHORS: readonly SeatAnchor[] = [
  { name: 'seat_0', kind: 'sofa', position: [SOFA_SEAT_X[0] ?? 0, SOFA.seatY, SOFA.seatZ], rotationY: 0.16 },
  { name: 'seat_1', kind: 'sofa', position: [SOFA_SEAT_X[1] ?? 0, SOFA.seatY, SOFA.seatZ], rotationY: 0.05 },
  { name: 'seat_2', kind: 'sofa', position: [SOFA_SEAT_X[2] ?? 0, SOFA.seatY, SOFA.seatZ], rotationY: -0.05 },
  { name: 'seat_3', kind: 'sofa', position: [SOFA_SEAT_X[3] ?? 0, SOFA.seatY, SOFA.seatZ], rotationY: -0.16 },
  { name: 'seat_4', kind: 'armchair', position: [-2.75, 0.52, 0.2], rotationY: 0.6 },
  { name: 'seat_5', kind: 'armchair', position: [2.75, 0.52, 0.2], rotationY: -0.6 },
  { name: 'seat_6', kind: 'pouf', position: [-0.95, 0.38, 1.5], rotationY: 0.24 },
  { name: 'seat_7', kind: 'pouf', position: [0.95, 0.38, 1.5], rotationY: -0.24 },
];

export const ARMCHAIRS = [
  { position: [-2.8, 0, 0.15] as Vec3, rotationY: 0.6, scale: 0.8 },
  { position: [2.8, 0, 0.15] as Vec3, rotationY: -0.6, scale: 0.8 },
] as const;

export const POUFS = [
  { position: [-0.95, 0, 1.5] as Vec3, color: '#b4532f' },
  { position: [0.95, 0, 1.5] as Vec3, color: '#2f6a66' },
] as const;

// ───────────────────────────── Wall frames ─────────────────────────────

export interface FrameAnchor {
  name: `frame_${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;
  position: Vec3;
}

/** 2 × 4 gallery grid on the back wall, above the sofa. */
export const FRAME_ANCHORS: readonly FrameAnchor[] = Array.from({ length: 8 }, (_, i) => {
  const row = Math.floor(i / 4);
  const col = i % 4;
  return {
    name: `frame_${i}` as FrameAnchor['name'],
    position: [(col - 1.5) * 1.18, row === 0 ? 3.2 : 2.3, ROOM.backZ + 0.05] as Vec3,
  };
});

// ───────────────────────────── Prop slots ─────────────────────────────

export interface PropSlotAnchor {
  name: string;
  position: Vec3;
  rotationY: number;
}

/**
 * 15 resting spots for the memory props the AI spawns. All are within the overview shot
 * and none overlap the decorative set-dressing (chai cups, diyas, tree presents).
 */
export const PROP_SLOT_ANCHORS: readonly PropSlotAnchor[] = [
  // coffee table (top at y = 0.41)
  { name: 'table_left', position: [-0.58, 0.41, 0.28], rotationY: 0.4 },
  { name: 'table_centre', position: [0.02, 0.41, 0.44], rotationY: 0.05 },
  { name: 'table_right', position: [0.6, 0.41, 0.3], rotationY: -0.35 },
  // mantel shelf (top at y = 1.5)
  { name: 'mantel_left', position: [2.78, 1.5, -2.16], rotationY: 0.2 },
  { name: 'mantel_centre', position: [3.45, 1.5, -2.16], rotationY: 0 },
  { name: 'mantel_right', position: [4.12, 1.5, -2.16], rotationY: -0.2 },
  // window sill (top at y = 1.27)
  { name: 'sill_left', position: [-4.05, 1.27, -2.2], rotationY: 0.3 },
  { name: 'sill_right', position: [-3.05, 1.27, -2.2], rotationY: -0.3 },
  // side table beside the sofa
  { name: 'side_table', position: [2.42, 0.62, -1.92], rotationY: -0.4 },
  // hearth
  { name: 'hearth_left', position: [2.7, 0.14, -1.72], rotationY: 0.5 },
  { name: 'hearth_right', position: [4.2, 0.14, -1.72], rotationY: -0.5 },
  // rug
  { name: 'rug_front_left', position: [-1.9, 0.04, 1.65], rotationY: 0.6 },
  { name: 'rug_front_right', position: [1.9, 0.04, 1.65], rotationY: -0.6 },
  { name: 'rug_centre', position: [0, 0.04, 2.25], rotationY: 0 },
  // beside the tree
  { name: 'tree_foot', position: [-2.4, 0.04, -0.55], rotationY: 0.8 },
];

// ───────────────────────────── Set pieces ─────────────────────────────

export const WINDOW = {
  /** Centre of the opening on the back wall. */
  position: [-3.55, 2.2, ROOM.backZ] as Vec3,
  width: 1.6,
  height: 1.9,
  sillY: 1.25,
} as const;

export const FIREPLACE = {
  position: [3.45, 0, ROOM.backZ] as Vec3,
  mantelY: 1.46,
  openingWidth: 1.1,
  openingHeight: 0.92,
} as const;

export const TREE = {
  position: [-3.5, 0, -1.2] as Vec3,
  scale: 1.2,
  trackRadius: 1.125,
} as const;

export const LAMP = {
  position: [-2.25, 0, -2.0] as Vec3,
  scale: 0.8,
  /** Bulb centre inside the shade; the warm shadow-casting light lives here. */
  bulb: [-2.25, 1.78, -2.0] as Vec3,
} as const;

export const STAR_LANTERN = {
  position: [-2.6, 3.25, -1.0] as Vec3,
  hangFromY: ROOM.height,
} as const;

// ───────────────────────────── Camera targets ─────────────────────────────

export interface CameraAnchor {
  position: Vec3;
  lookAt: Vec3;
}

export type FixedCameraTarget =
  | 'overview'
  | 'sofa'
  | 'window'
  | 'podium'
  | 'fireplace'
  | 'tree';

export const CAMERA_ANCHORS: Record<FixedCameraTarget, CameraAnchor> = {
  overview: { position: [0.2, 2.6, 5.5], lookAt: [0, 1.4, -1.0] },
  sofa: { position: [0, 1.85, 2.05], lookAt: [0, 1.08, -1.25] },
  window: { position: [-0.8, 2.5, 3.9], lookAt: [-3.55, 2.1, -2.4] },
  podium: { position: [0, 1.45, 2.75], lookAt: [0, 0.9, -0.25] },
  fireplace: { position: [1.6, 2.3, 3.8], lookAt: [3.45, 1.35, -2.2] },
  tree: { position: [-1.0, 2.1, 3.6], lookAt: [-3.5, 1.2, -1.2] },
};

export function frameCameraAnchor(index: number): CameraAnchor {
  const frame = FRAME_ANCHORS[Math.max(0, Math.min(7, Math.trunc(index)))] ?? FRAME_ANCHORS[0];
  const [fx, fy, fz] = frame?.position ?? [0, 2.3, ROOM.backZ];
  return { position: [fx * 0.85, fy - 0.05, fz + 1.85], lookAt: [fx, fy, fz] };
}
