import { describe, it, expect } from 'vitest';
import { legacyWorkouts } from '../src/lib/training/importLegacy.js';
import { analyze } from '../src/lib/training/engine.js';

describe('importar respaldos', () => {
  it('convierte fecha y sección', () => {
    const [w] = legacyWorkouts({ date: '5/8/2026', sections: [{ name: 'WOD', items: [{ desc: 'burpees', reps: 10 }] }] });
    expect(w.date).toBe('2026-08-05');
    expect(w.items[0]).toMatchObject({ name: 'burpees', category: 'WOD', reps: '10' });
  });
  it('descarta sesiones sin fecha', () => expect(legacyWorkouts([{ sections: [] }])).toEqual([]));
});

describe('análisis del WOD', () => {
  it('detecta movimientos y necesidades', () => {
    const r = analyze(['5 snatch', '400 m run']);
    expect(r.moves.map(m => m.label)).toEqual(['Snatch', 'Carrera / Remo']);
    expect(r.needs).toContain('overhead');
    expect(r.tech).toBe(true);
  });
});
