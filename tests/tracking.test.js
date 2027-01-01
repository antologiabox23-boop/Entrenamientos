import { describe, it, expect } from 'vitest';
import { buildIndex, lastUsed, weeklyVolume } from '../src/lib/training/tracking.js';

const clase = (date, names, planned) => ({ date, title: 'Clase', items: names.map(name => ({ name, ...(planned && { planned }) })) });

describe('seguimiento', () => {
  const workouts = [
    clase('2026-12-28', ['10 burpees', '20 burpees']),
    clase('2026-12-30', ['burpees']),
    clase('2027-01-05', ['burpees'], true)
  ];
  it('cuenta clases, no apariciones, e ignora las planificadas', () => {
    const [entry, ...rest] = [...buildIndex(workouts).values()];
    expect(rest).toHaveLength(0);
    expect(entry.sessions).toBe(2);
    expect(entry.last).toBe('2026-12-30');
  });
  it('indica hace cuánto se usó', () => {
    const index = buildIndex(workouts);
    expect(lastUsed('burpees', index, '2027-01-01').label).toBe('2 d');
    expect(lastUsed('rope climb', index, '2027-01-01').label).toBe('nunca');
  });
  it('agrupa el volumen por semana', () => expect(weeklyVolume(workouts, 1, '2027-01-01')).toEqual([{ start: '2026-12-28', count: 2 }]));
});
