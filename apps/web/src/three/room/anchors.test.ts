import { describe, expect, it } from 'vitest';
import {
  CAMERA_ANCHORS,
  FRAME_ANCHORS,
  PROP_SLOT_ANCHORS,
  ROOM,
  SEAT_ANCHORS,
  frameCameraAnchor,
} from './anchors.js';
import { PROP_SLOTS, computeSeatLayout, getFrameWorldPosition } from './layout.js';

const inside = (p: readonly [number, number, number]) =>
  Math.abs(p[0]) < ROOM.halfWidth && p[1] >= 0 && p[1] < ROOM.height && p[2] > ROOM.backZ && p[2] < ROOM.frontZ;

describe('room anchors', () => {
  it('exposes exactly 8 seats, 8 frames and 15 prop slots', () => {
    expect(SEAT_ANCHORS).toHaveLength(8);
    expect(FRAME_ANCHORS).toHaveLength(8);
    expect(PROP_SLOT_ANCHORS).toHaveLength(15);
    expect(PROP_SLOTS).toHaveLength(15);
  });

  it('uses unique anchor names', () => {
    for (const list of [SEAT_ANCHORS, FRAME_ANCHORS, PROP_SLOT_ANCHORS]) {
      expect(new Set(list.map((a) => a.name)).size).toBe(list.length);
    }
  });

  it('keeps every seat, slot and camera inside the room', () => {
    for (const a of [...SEAT_ANCHORS, ...PROP_SLOT_ANCHORS]) expect(inside(a.position)).toBe(true);
    for (const c of Object.values(CAMERA_ANCHORS)) expect(inside(c.position)).toBe(true);
    for (let i = 0; i < 8; i += 1) expect(inside(frameCameraAnchor(i).position)).toBe(true);
  });

  it('hangs frames on the back wall without overlapping each other', () => {
    for (const f of FRAME_ANCHORS) expect(f.position[2]).toBeGreaterThan(ROOM.backZ);
    const xs = [...new Set(FRAME_ANCHORS.map((f) => f.position[0]))].sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i += 1) expect((xs[i] ?? 0) - (xs[i - 1] ?? 0)).toBeGreaterThan(0.95);
    expect(getFrameWorldPosition(3)).toEqual([...(FRAME_ANCHORS[3]?.position ?? [])]);
  });

  it('fills seats sofa → armchairs → poufs and never seats two players at one spot', () => {
    for (let n = 0; n <= 8; n += 1) {
      const seats = computeSeatLayout(n);
      expect(seats).toHaveLength(n);
      const keys = seats.map((s) => s.position.map((v) => v.toFixed(2)).join(','));
      expect(new Set(keys).size).toBe(n);
    }
    expect(computeSeatLayout(5)[4]?.kind).toBe('armchair');
    expect(computeSeatLayout(7)[6]?.kind).toBe('pouf');
    expect(computeSeatLayout(2).every((s) => s.kind === 'sofa')).toBe(true);
  });
});
