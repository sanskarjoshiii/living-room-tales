import { describe, expect, it } from 'vitest';
import { APP_ROUTES } from './routes.js';

describe('APP_ROUTES', () => {
  it('defines all README §10 screens', () => {
    expect(APP_ROUTES.landing).toBe('/');
    expect(APP_ROUTES.tvSandbox).toBe('/tv?sandbox=1');
    expect(APP_ROUTES.play).toBe('/play');
    expect(APP_ROUTES.base).toBe('/base');
    expect(APP_ROUTES.keepsake).toBe('/keepsake');
  });
});
