import { describe, it, expect } from 'vitest';
import { setUserRules, canonicalOf } from '../src/lib/training/match.js';
import { buildIndex, lastUsed } from '../src/lib/training/tracking.js';

describe('Army plank y Military Plank', () => {
  it('son el mismo ejercicio, aunque tenga ficha propia', () => {
    setUserRules([], ['Military Plank']);
    expect(canonicalOf('12 Army plank').key).toBe(canonicalOf('Military Plank').key);
    const index = buildIndex([{ date: '2026-12-30', items: [{ name: 'Army plank' }] }]);
    expect(lastUsed('Military Plank', index, '2027-01-01').label).toBe('2 d');
    setUserRules([]);
  });
});
