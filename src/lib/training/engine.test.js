import { describe, expect, it } from 'vitest';
import { analyze, choose, coverage } from './engine.js';

const card = (overrides = {}) => ({
  use: 'Fortalecimiento',
  pattern: 'Sentadilla',
  region: ['Tren inferior'],
  primary: 'Cuádriceps',
  secondary: ['Glúteos'],
  objective: 'Fuerza',
  transfer: ['Back Squat'],
  demand: 'Media',
  family: 'sentadilla',
  ...overrides
});

describe('motor de selección con clasificación normalizada', () => {
  it('interpreta region como arreglo al filtrar fortalecimiento', () => {
    const list = [{ key: 'goblet', name: 'Goblet Squat', card: card(), last: '' }];
    const result = choose('fort', {
      list, wod: ['Back Squat'], style: 'auto', chosen: [],
      inSection: [], date: '2027-01-02'
    });
    expect(result?.[0]).toBe('Goblet Squat');
  });

  it('no mezcla ejercicios de Core dentro de fortalecimiento general', () => {
    const list = [
      { key: 'deadbug', name: 'Dead Bug', card: card({ region: ['Core'], primary: 'Abdomen y oblicuos', pattern: 'Core anti-extensión' }), last: '' },
      { key: 'split', name: 'Split Squat', card: card({ family: 'unilateral' }), last: '' }
    ];
    const result = choose('fort', {
      list, wod: ['Back Squat'], style: 'auto', chosen: [],
      inSection: [], date: '2027-01-02'
    });
    expect(result?.[0]).toBe('Split Squat');
  });

  it('identifica necesidades de un WOD con más de un movimiento principal', () => {
    const result = analyze(['10 Thrusters', '10 Pull-ups']);
    expect(result.moves.map(x => x.label)).toContain('Thruster / Wall ball');
    expect(result.moves.map(x => x.label)).toContain('Tracciones');
    expect(result.needs).toContain('pierna');
    expect(result.needs).toContain('traccion');
  });

  it('muestra cobertura de ejercicios mediante fichas normalizadas', () => {
    const list = [{ key: 'goblet_squat', name: 'Sentadilla goblet', card: card(), last: '' }];
    const result = coverage(['Back Squat'], [{ desc: 'Sentadilla goblet' }], list);
    const legs = result.needs.find(x => x.id === 'pierna');
    expect(legs.by).toContain('Sentadilla goblet');
  });
});
