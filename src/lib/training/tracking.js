import { canonicalOf } from './match.js';
import { addDays, daysBetween, mondayOf, todayISO } from './dates.js';

export const PATTERNS = ['sentadilla', 'bisagra', 'empuje', 'traccion', 'core', 'mono', 'movilidad', 'estiramiento'];

// Una clase es "planificada" si sus ítems llevan la marca (va dentro del JSON de items: no cambia la base de datos).
export const isPlanned = w => (w.items || []).some(i => i.planned);
export const doneWorkouts = workouts => workouts.filter(w => !isPlanned(w));

// Índice por movimiento principal. "sessions" cuenta clases, no apariciones.
export function buildIndex(workouts) {
  const map = new Map();
  doneWorkouts(workouts).forEach(w => {
    const seen = new Set();
    (w.items || []).forEach(it => {
      const c = canonicalOf(it.name);
      if (!c) return;
      if (!map.has(c.key)) map.set(c.key, { ...c, sessions: 0, last: '', variants: new Map(), history: [] });
      const o = map.get(c.key);
      o.variants.set(it.name, (o.variants.get(it.name) || 0) + 1);
      o.history.push({ date: w.date, title: w.title, name: it.name, sets: it.sets, reps: it.reps });
      if (w.date > o.last) o.last = w.date;
      if (!seen.has(c.key)) { seen.add(c.key); o.sessions++; }
    });
  });
  return map;
}

export function patternBalance(workouts, days = 14, today = todayISO()) {
  const since = addDays(today, -(days - 1));
  const count = Object.fromEntries(PATTERNS.map(p => [p, 0]));
  doneWorkouts(workouts).filter(w => w.date >= since && w.date <= today).forEach(w =>
    (w.items || []).forEach(it => { const c = canonicalOf(it.name); if (c && c.pat in count) count[c.pat]++; }));
  return count;
}

export function staleExercises(index, days = 14, today = todayISO()) {
  return [...index.values()]
    .filter(o => o.known && o.pat !== 'estiramiento' && o.pat !== 'movilidad' && daysBetween(o.last, today) >= days)
    .sort((a, b) => a.last.localeCompare(b.last));
}

export function weeklyVolume(workouts, weeks = 8, today = todayISO()) {
  const monday = mondayOf(today);
  const done = doneWorkouts(workouts);
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(monday, -7 * (weeks - 1 - i));
    return { start, count: done.filter(w => mondayOf(w.date) === start).length };
  });
}

export function lastUsed(name, index, today = todayISO()) {
  const c = canonicalOf(name);
  const o = c && index.get(c.key);
  if (!o) return { label: 'nunca', tone: 'fresh' };
  const d = daysBetween(o.last, today);
  if (d <= 0) return { label: 'hoy', tone: 'recent' };
  if (d === 1) return { label: 'ayer', tone: 'recent' };
  return { label: d + ' d', tone: d <= 7 ? 'recent' : d > 30 ? 'fresh' : '' };
}
