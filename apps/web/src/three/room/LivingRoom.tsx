import type { StageFrame } from '../stageView.js';
import { Shell } from './Shell.js';
import { RoomLayout } from './RoomLayout.js';
import { WinterWindow } from './WinterWindow.js';
import { Fireplace } from './Fireplace.js';
import { FloorLamp } from './FloorLamp.js';
import { PhotoFrames } from './PhotoFrames.js';
import { TreeLights } from './ChristmasTree.js';
import { ToyTrain } from './ToyTrain.js';
import { StarLantern } from './StarLantern.js';
import { Lighting } from './Lighting.js';
import { ChaiCups, ContactShadows, Curtains, Diyas, Poufs, Rangoli, SofaThrow } from './Details.js';
import { preloadKits } from './assets/kit.js';

preloadKits();

interface LivingRoomProps {
  frames: StageFrame[];
  /** Kept for the Stage API; seats are fixed anchors so the room doesn't change with count. */
  playerCount: number;
}

/**
 * Cosy winter-night living room (README §9): KayKit furniture + Kenney holiday set,
 * with hand-built fireplace, window, star lantern, rangoli and diyas.
 */
export function LivingRoom({ frames }: LivingRoomProps) {
  return (
    <group>
      <Lighting />
      <Shell />
      <WinterWindow />
      <Curtains />
      <Fireplace />
      <RoomLayout />
      <ToyTrain />
      <TreeLights />
      <StarLantern />
      <FloorLamp />
      <Poufs />
      <ChaiCups />
      <Diyas />
      <Rangoli />
      <SofaThrow />
      <ContactShadows />
      <PhotoFrames frames={frames} />
    </group>
  );
}
