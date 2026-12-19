export type StagePhase =
  | 'LOBBY'
  | 'ROUND_INTRO'
  | 'SUBMIT'
  | 'QUESTION_INTRO'
  | 'ANSWERING'
  | 'REVEAL'
  | 'LEADERBOARD'
  | 'FINAL';

export type HatId = 'none' | 'beanie' | 'tophat' | 'crown' | 'party' | 'sunhat' | 'cap';

export const ALL_HATS: readonly HatId[] = [
  'none',
  'beanie',
  'tophat',
  'crown',
  'party',
  'sunhat',
  'cap',
] as const;

export type SandboxPropId =
  | 'old_tv'
  | 'tea_cup'
  | 'cricket_bat'
  | 'radio'
  | 'cake'
  | 'generic_memory_box';

export type CameraTarget =
  | 'overview'
  | 'sofa'
  | 'window'
  | 'podium'
  | 'fireplace'
  | 'tree'
  | `frame:${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;

export interface StagePlayer {
  id: string;
  displayName: string;
  color: string;
  hat: HatId;
  connected: boolean;
  remote: boolean;
  score: number;
}

export interface StageFrame {
  index: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  lit: boolean;
  title: string;
  yearLabel: string;
  palette: readonly [string, string, string];
}

export interface StagePropInstance {
  instanceId: string;
  propId: SandboxPropId;
  slotIndex: number;
  spawnedAt: number;
}

/**
 * StageView is the ONLY input read by the 3D scene (`apps/web/src/three/`).
 * In Milestone B, `sandboxStore` produces it; in Phase 2, a mapper builds
 * the exact same shape from live WebSocket state.
 */
export interface StageView {
  roomCode: string;
  phase: StagePhase;
  headline: string;
  players: StagePlayer[];
  storytellerId: string | null;
  answeredPlayerIds: string[];
  answerPulseByPlayer: Record<string, number>;
  frames: StageFrame[];
  props: StagePropInstance[];
  cameraTarget: CameraTarget;
}
