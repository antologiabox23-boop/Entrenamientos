import { describe, it, expect } from 'vitest';
import { addDays, daysBetween, mondayOf, isoOf } from '../src/lib/training/dates.js';

describe('fechas', () => {
  it('usa la hora local, también de noche', () => expect(isoOf(new Date(2027, 0, 1, 23, 30))).toBe('2027-01-01'));
  it('suma días cruzando de año', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
  it('cuenta días entre fechas', () => expect(daysBetween('2026-12-25', '2027-01-01')).toBe(7));
  it('devuelve el lunes de la semana', () => {
    expect(mondayOf('2027-01-01')).toBe('2026-12-28');
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
  });
});
