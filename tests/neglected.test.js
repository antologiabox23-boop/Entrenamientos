import { describe, it, expect } from 'vitest';
import { buildIndex, neglectedMain } from '../src/lib/training/tracking.js';

const clase = (date, name) => ({ date, title: 'Clase', items: [{ name }] });

describe('principales sin realizar', () => {
  const groups = neglectedMain(buildIndex([clase('2026-12-01', 'pull up'), clase('2026-12-20', 'burpees'), clase('2026-11-01', 'air squat'), clase('2026-12-30', 'deadlift'), clase('2026-12-25', 'run')]), '2027-01-01');
  it('pone primero el más antiguo de cada tipo', () => expect(groups.map(g => [g.kind, g.list[0].id, g.list[0].days])).toEqual([['gimnastic', 'air_squat', 61], ['weightlifting', 'deadlift', 2], ['resistance', 'run', 7]]));
  it('separa los nunca registrados', () => expect(groups[0].never).not.toContain('Burpee'));
});
