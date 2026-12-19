import { ARMCHAIRS, FIREPLACE, LAMP, ROOM, SOFA, TREE, WINDOW } from './anchors.js';
import { place, StaticBatch, type Placement } from './assets/StaticBatch.js';
import { TRAIN_TRACK_PLACEMENTS } from './ToyTrain.js';

/**
 * The furnished room, as data. Every KayKit / Kenney model placed in the room is listed
 * here with its position relative to a named anchor from anchors.ts. All of it is baked into
 * ~3 merged meshes by <StaticBatch>, so furnishing the room costs almost no draw calls.
 */

const MANTEL_Z = ROOM.backZ + 0.26;
const [FX] = FIREPLACE.position;
const [TX, , TZ] = TREE.position;

const FURNITURE: readonly Placement[] = [
  // Seating group
  place('kaykit', 'couch_pillows', { position: SOFA.position, scale: SOFA.scale }),
  ...ARMCHAIRS.map((a) =>
    place('kaykit', 'armchair_pillows', { position: a.position, rotation: [0, a.rotationY, 0], scale: a.scale }),
  ),
  place('kaykit', 'table_low', { position: [0, 0, 0.4], scale: 0.8, tint: '#d9a273' }),
  place('kaykit', 'rug_oval_A', { position: [0, 0, 0.6], scale: [1.75, 0.35, 1.75], tint: '#a67c58' }),
  place('kaykit', 'rug_rectangle_B', { position: [FX, 0, -0.95], scale: [0.85, 0.3, 0.85], tint: '#7c3b30' }),

  // Beside the sofa
  place('kaykit', 'table_small', { position: [2.35, 0, -2.0], scale: 0.62 }),
  place('kaykit', 'cactus_small_A', { position: [2.2, 0.62, -2.2], scale: 0.5 }),

  // Side walls
  place('kaykit', 'cabinet_medium_decorated', { position: [4.28, 0, 1.9], rotation: [0, -Math.PI / 2, 0], scale: 0.95 }),
  place('kaykit', 'shelf_B_large_decorated', { position: [-4.74, 2.1, 1.8], rotation: [0, Math.PI / 2, 0], scale: 1.2 }),
  place('furniture', 'pottedPlant', { position: [-4.1, 0, 2.5], scale: 2.2 }),

  // Mantel
  place('kaykit', 'pictureframe_standing_A', { position: [FX - 0.35, FIREPLACE.mantelY, MANTEL_Z], rotation: [0, -0.15, 0], scale: 0.55 }),
  place('kaykit', 'book_set', { position: [FX + 0.45, FIREPLACE.mantelY, MANTEL_Z], rotation: [0, 0.3, 0], scale: 0.55 }),
  place('holiday', 'nutcracker', { position: [FX + 1.05, FIREPLACE.mantelY, MANTEL_Z + 0.02], rotation: [0, -0.3, 0], scale: 0.6 }),
  place('holiday', 'candy-cane-red', { position: [FX - 0.78, FIREPLACE.mantelY, MANTEL_Z + 0.12], rotation: [0, 0.5, 0], scale: 0.7 }),
  place('holiday', 'candy-cane-green', { position: [FX - 0.7, FIREPLACE.mantelY, MANTEL_Z + 0.14], rotation: [0, -0.4, 0], scale: 0.7 }),
  place('holiday', 'wreath-decorated', { position: [FX, 2.72, ROOM.backZ + 0.3], scale: 1.5 }),

  // Stockings hung from the mantel front
  place('holiday', 'sock-red', { position: [FX - 0.85, FIREPLACE.mantelY - 0.66, ROOM.backZ + 0.62], scale: 0.9 }),
  place('holiday', 'sock-green-cane', { position: [FX - 0.3, FIREPLACE.mantelY - 0.7, ROOM.backZ + 0.62], scale: 0.9 }),
  place('holiday', 'sock-red-cane', { position: [FX + 0.3, FIREPLACE.mantelY - 0.7, ROOM.backZ + 0.62], scale: 0.9 }),
  place('holiday', 'sock-green', { position: [FX + 0.85, FIREPLACE.mantelY - 0.66, ROOM.backZ + 0.62], scale: 0.9 }),

  // Window dressing
  place('holiday', 'snowflake-a', { position: [WINDOW.position[0] - 0.45, 2.75, ROOM.backZ - 0.0], scale: 0.9 }),
  place('holiday', 'snowflake-b', { position: [WINDOW.position[0] + 0.3, 2.55, ROOM.backZ - 0.0], scale: 0.75 }),
  place('holiday', 'snowflake-c', { position: [WINDOW.position[0] + 0.55, 3.0, ROOM.backZ - 0.0], scale: 0.6 }),
  place('holiday', 'lights-colored', { position: [WINDOW.position[0], 3.28, ROOM.backZ + 0.16], scale: 1.7 }),

  // Christmas tree + gifts + sled
  place('holiday', 'tree-decorated', { position: [TX, 0, TZ], scale: TREE.scale }),
  place('holiday', 'present-a-cube', { position: [TX + 0.55, 0, TZ + 1.4], rotation: [0, 0.4, 0], scale: 0.62 }),
  place('holiday', 'present-b-rectangle', { position: [TX - 0.3, 0, TZ + 1.5], rotation: [0, -0.3, 0], scale: 0.6 }),
  place('holiday', 'present-a-round', { position: [TX - 1.05, 0, TZ + 1.05], rotation: [0, 0.2, 0], scale: 0.55 }),
  place('holiday', 'present-b-cube', { position: [TX - 1.2, 0, TZ + 0.2], rotation: [0, 0.8, 0], scale: 0.5 }),
  place('holiday', 'present-a-rectangle', { position: [TX + 1.2, 0, TZ + 1.0], rotation: [0, 0.9, 0], scale: 0.5 }),
  place('holiday', 'sled', { position: [TX - 1.25, 0, TZ - 0.75], rotation: [0, Math.PI / 2 + 0.2, 0], scale: 0.9 }),
];

const LAMP_BATCH: readonly Placement[] = [
  place('kaykit', 'lamp_standing', { position: LAMP.position, scale: LAMP.scale }),
];

export function RoomLayout() {
  return (
    <group>
      <StaticBatch placements={FURNITURE} />
      {/* Lamp is split out so its shade doesn't shadow the bulb inside it. */}
      <StaticBatch placements={LAMP_BATCH} castShadow={false} />
      <StaticBatch placements={TRAIN_TRACK_PLACEMENTS} castShadow={false} />
    </group>
  );
}
