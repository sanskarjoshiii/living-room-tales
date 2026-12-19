import { describe, expect, it } from 'vitest';
import { API_PACKAGE } from './index.js';

describe('@hometales/api', () => {
  it('exports package identifier', () => {
    expect(API_PACKAGE).toBe('@hometales/api');
  });
});
