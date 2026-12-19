import { describe, expect, it } from 'vitest';
import { AI_PACKAGE } from './index.js';

describe('@hometales/ai', () => {
  it('exports package identifier', () => {
    expect(AI_PACKAGE).toBe('@hometales/ai');
  });
});
