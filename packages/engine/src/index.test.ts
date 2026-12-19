import { describe, expect, it } from 'vitest';
import { ENGINE_PACKAGE } from './index.js';

describe('@hometales/engine', () => {
  it('exports package identifier', () => {
    expect(ENGINE_PACKAGE).toBe('@hometales/engine');
  });
});
