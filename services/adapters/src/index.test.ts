import { describe, expect, it } from 'vitest';
import { ADAPTERS_PACKAGE } from './index.js';

describe('@hometales/adapters', () => {
  it('exports package identifier', () => {
    expect(ADAPTERS_PACKAGE).toBe('@hometales/adapters');
  });
});
