import { beforeEach, describe, expect, it } from 'vitest';
import { computeSeatLayout } from '../room/layout.js';
import { useSandboxStore } from './sandboxStore.js';

describe('Milestone B 3D sandbox store & layout', () => {
  beforeEach(() => {
    useSandboxStore.getState().resetSandbox();
  });

  it('starts with the 4 Deshmukh family players (Rohan remote)', () => {
    const state = useSandboxStore.getState();
    expect(state.players.map((p) => p.displayName)).toEqual(['Aaji', 'Baba', 'Aai', 'Rohan']);
    expect(state.players.find((p) => p.id === 'rohan')?.remote).toBe(true);
  });

  it('clamps player count between 2 and 8 and computes matching seat transforms', () => {
    const store = useSandboxStore.getState();
    for (let i = 0; i < 10; i += 1) {
      store.addPlayer();
    }
    expect(useSandboxStore.getState().players).toHaveLength(8);
    expect(computeSeatLayout(8)).toHaveLength(8);

    for (let i = 0; i < 10; i += 1) {
      store.removePlayer();
    }
    expect(useSandboxStore.getState().players).toHaveLength(2);
    expect(computeSeatLayout(2)).toHaveLength(2);
  });

  it('handles answer pulses, storyteller glow, frame lighting, prop pop-in, and camera moves', () => {
    const store = useSandboxStore.getState();

    store.setStoryteller('aaji');
    expect(useSandboxStore.getState().storytellerId).toBe('aaji');

    store.triggerAnswer('baba');
    expect(useSandboxStore.getState().answeredPlayerIds).toContain('baba');
    expect(useSandboxStore.getState().answerPulseByPlayer['baba']).toBe(1);

    store.toggleFrame(0, true);
    expect(useSandboxStore.getState().frames[0]?.lit).toBe(true);
    expect(useSandboxStore.getState().cameraTarget).toBe('frame:0');

    store.spawnProp('old_tv');
    expect(useSandboxStore.getState().props).toHaveLength(1);
    expect(useSandboxStore.getState().props[0]?.propId).toBe('old_tv');
  });
});
