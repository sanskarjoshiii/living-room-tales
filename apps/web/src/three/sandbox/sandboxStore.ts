import { create } from 'zustand';
import { PROP_SLOTS } from '../room/layout.js';
import type {
  CameraTarget,
  HatId,
  SandboxPropId,
  StageFrame,
  StagePhase,
  StagePlayer,
  StageView,
} from '../stageView.js';

const FAMILY_ROSTER: ReadonlyArray<{
  id: string;
  displayName: string;
  color: string;
  hat: HatId;
  remote: boolean;
}> = [
  { id: 'aaji', displayName: 'Aaji', color: '#9b3d4a', hat: 'none', remote: false },
  { id: 'baba', displayName: 'Baba', color: '#2d6a68', hat: 'none', remote: false },
  { id: 'aai', displayName: 'Aai', color: '#b5544a', hat: 'none', remote: false },
  { id: 'rohan', displayName: 'Rohan', color: '#1f5a8a', hat: 'none', remote: true },
  { id: 'priya', displayName: 'Priya', color: '#8d4b75', hat: 'none', remote: true },
  { id: 'kaka', displayName: 'Kaka', color: '#3d6b4d', hat: 'none', remote: false },
  { id: 'kaku', displayName: 'Kaku', color: '#c28336', hat: 'none', remote: false },
  { id: 'chintu', displayName: 'Chintu', color: '#2b709c', hat: 'none', remote: false },
];

const INITIAL_FRAMES: StageFrame[] = [
  {
    index: 0,
    lit: false,
    title: 'First TV Night',
    yearLabel: '1984',
    palette: ['#f97316', '#fde68a', '#78350f'],
  },
  {
    index: 1,
    lit: false,
    title: 'Monsoon Verandah Chai',
    yearLabel: '1992',
    palette: ['#0284c7', '#bae6fd', '#14532d'],
  },
  {
    index: 2,
    lit: false,
    title: 'Gully Cricket Sixer',
    yearLabel: '1999',
    palette: ['#eab308', '#fef08a', '#713f12'],
  },
  {
    index: 3,
    lit: false,
    title: 'Dadar Train Adventure',
    yearLabel: '1988',
    palette: ['#db2777', '#fbcfe8', '#4c1d95'],
  },
  {
    index: 4,
    lit: false,
    title: 'Diwali Terrace Lanterns',
    yearLabel: '2003',
    palette: ['#7c3aed', '#f59e0b', '#311042'],
  },
  {
    index: 5,
    lit: false,
    title: 'Summer Mango Crate',
    yearLabel: '1995',
    palette: ['#ea580c', '#fed7aa', '#365314'],
  },
  {
    index: 6,
    lit: false,
    title: 'School Annual Day',
    yearLabel: '2007',
    palette: ['#2563eb', '#bfdbfe', '#1e3a8a'],
  },
  {
    index: 7,
    lit: false,
    title: 'Aaji’s Brass Radio',
    yearLabel: '1978',
    palette: ['#d97706', '#fef3c7', '#451a03'],
  },
];

function createInitialPlayers(count = 4): StagePlayer[] {
  return FAMILY_ROSTER.slice(0, count).map((member) => ({
    id: member.id,
    displayName: member.displayName,
    color: member.color,
    hat: member.hat,
    connected: true,
    remote: member.remote,
    score: 0,
  }));
}

export interface SandboxState extends StageView {
  isSimulatingQuestion: boolean;
  showStats: boolean;
  addPlayer: () => void;
  removePlayer: () => void;
  triggerAnswer: (playerId: string) => void;
  clearAnswers: () => void;
  setStoryteller: (playerId: string | null) => void;
  toggleConnection: (playerId: string) => void;
  toggleRemote: (playerId: string) => void;
  cycleHat: (playerId: string) => void;
  toggleFrame: (index: StageFrame['index'], focusCamera?: boolean) => void;
  spawnProp: (propId: SandboxPropId) => void;
  clearProps: () => void;
  setCameraTarget: (target: CameraTarget) => void;
  setPhase: (phase: StagePhase, headline?: string) => void;
  toggleStats: () => void;
  playFakeQuestion: () => void;
  resetSandbox: () => void;
}

const HATS_CYCLE: HatId[] = ['none', 'sunhat', 'tophat', 'crown', 'cap', 'beanie', 'party'];

let activeSimulationTimers: Array<ReturnType<typeof setTimeout>> = [];
let propSeq = 1;

function clearSimulationTimers(): void {
  for (const timer of activeSimulationTimers) {
    clearTimeout(timer);
  }
  activeSimulationTimers = [];
}

export const useSandboxStore = create<SandboxState>((set, get) => ({
  roomCode: 'DEMO01',
  phase: 'LOBBY',
  headline: 'Sandbox ready — 4 Deshmukh family players seated on the sofa',
  players: createInitialPlayers(4),
  storytellerId: null,
  answeredPlayerIds: [],
  answerPulseByPlayer: {},
  frames: INITIAL_FRAMES,
  props: [],
  cameraTarget: 'overview',
  isSimulatingQuestion: false,
  showStats: true,

  addPlayer: () =>
    set((state) => {
      if (state.players.length >= 8) return state;
      const usedIds = new Set(state.players.map((p) => p.id));
      const candidate = FAMILY_ROSTER.find((m) => !usedIds.has(m.id));
      if (!candidate) return state;
      return {
        players: [
          ...state.players,
          {
            id: candidate.id,
            displayName: candidate.displayName,
            color: candidate.color,
            hat: candidate.hat,
            connected: true,
            remote: candidate.remote,
            score: 0,
          },
        ],
        headline: `${candidate.displayName} joined the living room (${state.players.length + 1} players)`,
      };
    }),

  removePlayer: () =>
    set((state) => {
      if (state.players.length <= 2) return state;
      const removed = state.players[state.players.length - 1];
      const nextPlayers = state.players.slice(0, -1);
      return {
        players: nextPlayers,
        storytellerId:
          removed && state.storytellerId === removed.id ? null : state.storytellerId,
        answeredPlayerIds: removed
          ? state.answeredPlayerIds.filter((id) => id !== removed.id)
          : state.answeredPlayerIds,
        headline: removed
          ? `${removed.displayName} left (${nextPlayers.length} players)`
          : state.headline,
      };
    }),

  triggerAnswer: (playerId) =>
    set((state) => {
      const player = state.players.find((p) => p.id === playerId);
      if (!player || !player.connected) return state;
      const nextPulse = (state.answerPulseByPlayer[playerId] ?? 0) + 1;
      const hasAnswered = state.answeredPlayerIds.includes(playerId);
      return {
        answeredPlayerIds: hasAnswered
          ? state.answeredPlayerIds
          : [...state.answeredPlayerIds, playerId],
        answerPulseByPlayer: {
          ...state.answerPulseByPlayer,
          [playerId]: nextPulse,
        },
        headline: `${player.displayName} locked in an answer!`,
      };
    }),

  clearAnswers: () =>
    set({
      answeredPlayerIds: [],
      headline: 'Cleared player answer markers',
    }),

  setStoryteller: (playerId) =>
    set((state) => {
      const nextId = state.storytellerId === playerId ? null : playerId;
      const player = state.players.find((p) => p.id === nextId);
      return {
        storytellerId: nextId,
        headline: player ? `${player.displayName} is the Storyteller ✨` : 'No active storyteller',
      };
    }),

  toggleConnection: (playerId) =>
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId ? { ...p, connected: !p.connected } : p,
      ),
    })),

  toggleRemote: (playerId) =>
    set((state) => ({
      players: state.players.map((p) => (p.id === playerId ? { ...p, remote: !p.remote } : p)),
    })),

  cycleHat: (playerId) =>
    set((state) => ({
      players: state.players.map((p) => {
        if (p.id !== playerId) return p;
        const idx = HATS_CYCLE.indexOf(p.hat);
        const nextHat = HATS_CYCLE[(idx + 1) % HATS_CYCLE.length] ?? 'beanie';
        return { ...p, hat: nextHat };
      }),
    })),

  toggleFrame: (index, focusCamera = false) =>
    set((state) => {
      const targetFrame = state.frames.find((f) => f.index === index);
      const nextLit = targetFrame ? !targetFrame.lit : true;
      return {
        frames: state.frames.map((f) => (f.index === index ? { ...f, lit: nextLit } : f)),
        cameraTarget: focusCamera && nextLit ? `frame:${index}` : state.cameraTarget,
        headline: targetFrame
          ? `${nextLit ? 'Lit' : 'Dimmed'} frame #${index + 1}: "${targetFrame.title}"`
          : state.headline,
      };
    }),

  spawnProp: (propId) =>
    set((state) => {
      const slotIndex = state.props.length;
      propSeq += 1;
      return {
        props: [
          ...state.props,
          {
            instanceId: `prop_${propSeq}_${propId}`,
            propId,
            slotIndex,
            spawnedAt: performance.now(),
          },
        ],
        headline: `Popped memory prop "${propId}" into room slot #${(slotIndex % PROP_SLOTS.length) + 1}`,
      };
    }),

  clearProps: () =>
    set({
      props: [],
      headline: 'Cleared spawned memory props',
    }),

  setCameraTarget: (target) =>
    set({
      cameraTarget: target,
      headline: `Camera moved to "${target}"`,
    }),

  setPhase: (phase, headline) =>
    set(() => ({
      phase,
      headline: headline ?? `Phase → ${phase}`,
    })),

  toggleStats: () => set((state) => ({ showStats: !state.showStats })),

  playFakeQuestion: () => {
    clearSimulationTimers();
    const currentPlayers = get().players.filter((p) => p.connected);
    const storyteller = currentPlayers[0];
    if (!storyteller) return;

    const guessers = currentPlayers.slice(1);
    const unlitFrame = get().frames.find((f) => !f.lit) ?? get().frames[0];
    const frameIndex = unlitFrame?.index ?? 0;
    const demoProps: SandboxPropId[] = ['old_tv', 'tea_cup', 'cricket_bat'];
    const chosenProp = demoProps[frameIndex % demoProps.length] ?? 'old_tv';

    // 1. QUESTION_INTRO
    set({
      isSimulatingQuestion: true,
      phase: 'QUESTION_INTRO',
      storytellerId: storyteller.id,
      answeredPlayerIds: [],
      cameraTarget: 'sofa',
      headline: `Intro: AI Host introduces ${storyteller.displayName}'s memory…`,
    });

    // 2. ANSWERING
    activeSimulationTimers.push(
      setTimeout(() => {
        set({
          phase: 'ANSWERING',
          cameraTarget: 'overview',
          headline: 'Answering: True or Bluff — "The whole lane sat in our room to watch TV!"',
        });
      }, 2200),
    );

    // Staggered player answers
    guessers.forEach((guesser, idx) => {
      activeSimulationTimers.push(
        setTimeout(() => {
          get().triggerAnswer(guesser.id);
        }, 3300 + idx * 950),
      );
    });

    const revealDelay = 3300 + guessers.length * 950 + 900;

    // 3. REVEAL (frame lights up + camera dollies to frame + prop pops in)
    activeSimulationTimers.push(
      setTimeout(() => {
        set((state) => ({
          phase: 'REVEAL',
          frames: state.frames.map((f) => (f.index === frameIndex ? { ...f, lit: true } : f)),
          cameraTarget: `frame:${frameIndex}`,
          headline: `Reveal: It's TRUE! Frame #${frameIndex + 1} lights up & "${chosenProp}" pops in!`,
        }));
      }, revealDelay),
    );

    activeSimulationTimers.push(
      setTimeout(() => {
        get().spawnProp(chosenProp);
        set({ cameraTarget: 'overview' });
      }, revealDelay + 1700),
    );

    // 4. LEADERBOARD
    activeSimulationTimers.push(
      setTimeout(() => {
        set((state) => ({
          phase: 'LEADERBOARD',
          isSimulatingQuestion: false,
          players: state.players.map((p) => ({
            ...p,
            score:
              p.id === storyteller.id
                ? p.score + 100
                : state.answeredPlayerIds.includes(p.id)
                  ? p.score + 124
                  : p.score,
          })),
          headline: 'Leaderboard: Points awarded — ready for the next memory!',
        }));
      }, revealDelay + 3600),
    );
  },

  resetSandbox: () => {
    clearSimulationTimers();
    set({
      phase: 'LOBBY',
      headline: 'Sandbox reset to 4 Deshmukh family players',
      players: createInitialPlayers(4),
      storytellerId: null,
      answeredPlayerIds: [],
      answerPulseByPlayer: {},
      frames: INITIAL_FRAMES,
      props: [],
      cameraTarget: 'overview',
      isSimulatingQuestion: false,
    });
  },
}));
