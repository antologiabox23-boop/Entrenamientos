// Convierte respaldos del Box Trainer anterior al formato de entrenamientos actual.
import { canonicalOf, norm } from './match.js';

const CATEGORY = name => {
  const n = norm(name);
  if (/wod/.test(n)) return 'WOD';
  if (/estiramiento/.test(n)) return 'Estiramiento';
  if (/especifica/.test(n)) return 'Activación específica';
  if (/movilidad/.test(n)) return 'Movilidad';
  if (/fortalecimiento/.test(n)) return 'Fortalecimiento';
  if (/core/.test(n)) return 'Core';
  if (/tecnica/.test(n)) return 'Técnica';
  return 'Activación general';
};

function toWorkout(o) {
  if (!o) return null;
  let date = o.date || o.d || '';
  const m = String(date).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) date = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const planned = o.status === 'planned';
  const items = (o.sections || o.s || []).flatMap(sec => {
    const category = CATEGORY(sec.name || sec.title || sec.n || '');
    return (sec.items || sec.i || []).map(it => {
      const [name, sets, reps] = Array.isArray(it) ? it : [it.desc, it.sets, it.reps];
      if (!name) return null;
      const c = canonicalOf(name);
      return { exerciseId: 'custom-' + (c ? c.key : norm(name)), name, category, sets: String(sets ?? ''), reps: String(reps ?? ''), ...(planned && { planned: true }) };
    }).filter(Boolean);
  });
  if (!items.length) return null;
  return { id: crypto.randomUUID(), date, title: o.title || o.t || 'Sesión', duration: Number(o.duration) || 60, notes: o.notes || '', items };
}

export function legacyWorkouts(data) {
  let list = [];
  if (Array.isArray(data)) list = data;
  else if (Array.isArray(data?.sessions)) list = data.sessions;
  else if (data?.library) list = [data.draft, ...data.library.map(x => x.data || x)];
  else if (data?.draft) list = [data.draft];
  else if (data?.sections || data?.s) list = [data];
  return list.map(toWorkout).filter(Boolean);
}

export const workoutKey = w => [w.date, norm(w.title), (w.items || []).length].join('|');
