import { describe, expect, it } from 'vitest';
import { resolveApiBase } from './api.js';

describe('resolveApiBase', () => {
  it('defaults to /api when unset or blank', () => {
    expect(resolveApiBase(undefined)).toBe('/api');
    expect(resolveApiBase('')).toBe('/api');
    expect(resolveApiBase('   ')).toBe('/api');
  });

  it('appends /api when given a bare origin URL', () => {
    expect(resolveApiBase('https://projectilesim.onrender.com')).toBe('https://projectilesim.onrender.com/api');
    expect(resolveApiBase('https://projectilesim.onrender.com/')).toBe('https://projectilesim.onrender.com/api');
  });

  it('preserves an existing /api suffix without duplicating it', () => {
    expect(resolveApiBase('https://projectilesim.onrender.com/api')).toBe(
      'https://projectilesim.onrender.com/api',
    );
    expect(resolveApiBase('https://projectilesim.onrender.com/api/')).toBe(
      'https://projectilesim.onrender.com/api',
    );
  });
});
