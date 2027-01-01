import { describe, it, expect } from 'vitest';
import { lineAt, suggest } from '../src/lib/training/suggest.js';

describe('sugerencias', () => {
  it('omite la cantidad al inicio de la línea', () => {
    const text = '400 m run\n21-15-9 thr';
    expect(lineAt(text, text.length).query).toBe('thr');
  });
  it('busca por comienzo de palabra, sin tildes', () => expect(suggest(['Elevación de talones', 'Remo'], 'elevacion tal')).toEqual(['Elevación de talones']));
  it('no sugiere con una sola letra', () => expect(suggest(['Remo'], 'r')).toEqual([]));
});
