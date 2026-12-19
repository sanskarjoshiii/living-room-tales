import { describe, expect, it } from 'vitest';
import { SHARED_PACKAGE } from './index.js';

describe('@hometales/shared', () => {
  it('exports package identifier', () => {
    expect(SHARED_PACKAGE).toBe('@hometales/shared');
  });
});
