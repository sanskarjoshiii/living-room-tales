export interface SeatTransform {
  position: [number, number, number];
  rotationY: number;
  seatedOnSofa: boolean;
}

/**
 * Computes cosy seating positions for 2–8 players.
 * - Players 0..4 sit centered across the plush sofa cushions facing slightly inward.
 * - Players 5..7 sit on low floor poufs angled around the rug edges so everyone stays visible.
 */
export function computeSeatLayout(playerCount: number): SeatTransform[] {
  const clamped = Math.max(0, Math.min(8, playerCount));
  const sofaCount = Math.min(5, clamped);
  const poufCount = Math.max(0, clamped - 5);

  const seats: SeatTransform[] = [];

  // Sofa cushions span x in [-1.85, 1.85], top cushion surface y = 0.57, z = -1.24
  const maxSpan = sofaCount <= 2 ? 1.18 : sofaCount === 3 ? 1.92 : sofaCount === 4 ? 2.58 : 3.12;
  for (let i = 0; i < sofaCount; i += 1) {
    const t = sofaCount === 1 ? 0 : i / (sofaCount - 1) - 0.5; // -0.5 .. +0.5
    const x = t * maxSpan;
    const z = -1.26 + Math.abs(t) * 0.12;
    const rotationY = -t * 0.3;
    seats.push({
      position: [x, 0.57, z],
      rotationY,
      seatedOnSofa: true,
    });
  }

  // Floor pouf positions around the rug edges for players 6, 7, 8 (pouf top y = 0.38)
  const poufPresets: Array<{ position: [number, number, number]; rotationY: number }> = [
    { position: [-2.45, 0.38, -0.35], rotationY: 0.58 },
    { position: [2.45, 0.38, -0.35], rotationY: -0.58 },
    { position: [-2.2, 0.38, 0.85], rotationY: 0.95 },
  ];

  for (let i = 0; i < poufCount; i += 1) {
    const preset = poufPresets[i];
    if (preset) {
      seats.push({
        position: preset.position,
        rotationY: preset.rotationY,
        seatedOnSofa: false,
      });
    }
  }

  return seats;
}

/**
 * World-space positions for the 8 gallery photo frames on the wall behind the sofa.
 * Arranged in a warm 2x4 gallery grid.
 */
export function getFrameWorldPosition(index: number): [number, number, number] {
  const row = Math.floor(index / 4); // 0 = top row, 1 = bottom row
  const col = index % 4; // 0..3
  const x = (col - 1.5) * 1.18;
  const y = row === 0 ? 3.22 : 2.28;
  const z = -2.38;
  return [x, y, z];
}

/**
 * World-space display slots around the living room where spawned memory props rest.
 */
export const PROP_SLOTS: ReadonlyArray<{
  position: [number, number, number];
  rotationY: number;
}> = [
  // Coffee table center & corners
  { position: [0, 0.48, 0.15], rotationY: 0.15 },
  { position: [-0.68, 0.48, 0.18], rotationY: 0.45 },
  { position: [0.68, 0.48, 0.12], rotationY: -0.35 },
  // Wooden credenza / TV cabinet top on the right
  { position: [3.35, 1.02, -0.8], rotationY: -0.75 },
  { position: [3.35, 1.02, 0.05], rotationY: -0.85 },
  { position: [3.35, 1.02, 0.85], rotationY: -1.0 },
  // Cosy rug & side-table spots
  { position: [-1.55, 0.06, 0.72], rotationY: 0.55 },
  { position: [1.55, 0.06, 0.78], rotationY: -0.5 },
  { position: [-2.85, 0.72, -1.55], rotationY: 0.4 },
  { position: [2.45, 0.06, -1.45], rotationY: -0.45 },
];
