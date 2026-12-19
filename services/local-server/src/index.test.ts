import { describe, expect, it } from 'vitest';
import { LOCAL_SERVER_PACKAGE } from './index.js';

describe('@hometales/local-server', () => {
  it('exports package identifier', () => {
    expect(LOCAL_SERVER_PACKAGE).toBe('@hometales/local-server');
  });
});
