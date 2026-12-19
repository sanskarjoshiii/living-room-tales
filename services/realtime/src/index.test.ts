import { describe, expect, it } from 'vitest';
import { REALTIME_PACKAGE } from './index.js';

describe('@hometales/realtime', () => {
  it('exports package identifier', () => {
    expect(REALTIME_PACKAGE).toBe('@hometales/realtime');
  });
});
