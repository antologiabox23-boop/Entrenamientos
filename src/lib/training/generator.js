// Lógica del generador del Box Trainer, sin dependencias de la interfaz.
import { GEN, P, CNT, GSEC } from './generatorData.js';
import { canonicalOf, norm } from './match.js';
import { daysBetween, todayISO } from './dates.js';
import { pickVariant, variantHistory } from './variants.js';
import { choose, analyze, familiesOf, chooseGoal } from './engine.js';

export { GSEC };
const HARD = /muscle|toes|t2b|c2b|chest to bar|kip/i;
const KEYS = ['act', 'mov', 'fort', 'core', 'esp', 'est'];

const toItem = (a, rounds) => ({ desc: a[0], sets: String(rounds || 1), reps: a[2] || '' });

export function seconds(x) {
  const sets = +x.sets || 1, r = (x.reps || '').toLowerCase(), m = /lado|alternad/.test(r) ? 2 : 1;
  let w, q;
  if ((q = r.match(/(\d+)\s*min/))) w = q[1] * 60 * m;
  else if ((q = r.match(/(\d+)\s*(segundos|seg|s\b|")/))) w = q[1] * m;
  else if ((q = r.match(/(\d+)\s*(metros|m\b)/))) w = q[1] * 0.4 * m;
  else { const n = parseInt(r, 10); w = (Number.isNaN(n) ? 8 : n) * 3.5 * m; }
  return sets * (w + 12) + 15;
}
export const minutes = (plan, k) => (plan[k] || []).reduce((a, x) => a + seconds(x), 0) / 60;

function espSources(plan) {
  const hard = HARD.test(plan.wod.join(' '));
  const t = plan.matched.filter(p => p.tech || (p === P.pull && hard));
  return t.length ? t : plan.matched;
}
function pool(plan, k) {
  const g = x => plan.matched.flatMap(p => p[x] || []);
  if (k === 'act') return GEN.act;
  if (k === 'mov') return g('mov').concat(GEN.mov);
  if (k === 'esp') return espSources(plan).flatMap(p => p.esp || []);
  return g('est').concat(GEN.est);
}

// Prioriza lo que lleva más tiempo sin usarse, con un poco de azar entre empates.
export function pick(plan, k, index, skip, today = todayISO(), seen = []) {
  // Primero algo que aún no haya salido (biblioteca y luego lista base); si no queda, vuelve a empezar.
  return search(plan, k, index, skip, today, seen) || (seen.length ? search(plan, k, index, skip, today, []) : null);
}

function search(plan, k, index, skip, today, seen) {
  // Primero la biblioteca con fichas; si no hay candidatos, la lista base.
  if (plan.library?.length) {
    const chosen = KEYS.flatMap(s => plan[s] || []).filter(x => x !== skip && x.desc);
    const options = { list: plan.library, wod: plan.wod, style: plan.style, chosen, inSection: (plan[k] || []).filter(x => x !== skip), skip, date: plan.date };
    const v = choose(k, { ...options, seen });
    if (v) return toItem(v, plan.rounds[k]);
  }
  if (k === 'fort' || k === 'core') {
    const options = { wod: plan.wod, style: plan.style, history: plan.history, chosen: (plan[k] || []).filter(x => x !== skip), skip, date: plan.date };
    const v = pickVariant(k, { ...options, seen });
    return v ? toItem(v, plan.rounds[k]) : null;
  }
  const used = KEYS.flatMap(s => plan[s] || []).filter(x => x !== skip && x.desc).map(x => norm(x.desc));
  // La lista base tampoco repite una familia que ya está en la clase.
  const library = plan.library || [];
  const taken = familiesOf(library, KEYS.flatMap(s => plan[s] || []).filter(x => x !== skip && x.desc));
  const sameFamily = name => taken.has(library.find(e => e.key === canonicalOf(name)?.key)?.card.family);
  const unique = new Set();
  const candidates = pool(plan, k).filter(x => {
    const n = norm(x[0]);
    if (unique.has(n)) return false;
    unique.add(n);
    if (sameFamily(x[0])) return false;
    return !(skip && norm(skip.desc) === n) && !used.some(u => u.startsWith(n) || n.startsWith(u));
  }).map(x => {
    const c = canonicalOf(x[0]);
    const o = c && index.get(c.key);
    const days = o ? daysBetween(o.last, today) : 9999;
    return [-days + Math.random() * 3, x];
  }).sort((a, b) => a[0] - b[0]);
  const shown = new Set(seen.map(norm));
  const next = candidates.find(c => !shown.has(norm(c[1][0])));
  return next ? toItem(next[1], plan.rounds[k]) : null;
}

export function setRounds(plan, k, r) {
  return { ...plan, rounds: { ...plan.rounds, [k]: r }, [k]: (plan[k] || []).map(x => ({ ...x, sets: String(r) })) };
}

function build(plan, k, budget, index, seed = [], count = CNT[k]) {
  plan[k] = [...seed];
  plan.rounds[k] = 1;
  for (let i = seed.length; i < count; i++) { const x = pick(plan, k, index); if (!x) break; plan[k].push(x); }
  const one = minutes(plan, k) || 1;
  const r = k === 'est' ? 1 : Math.max(1, Math.min(4, Math.round(budget / one)));
  plan.rounds[k] = r;
  plan[k].forEach(x => { x.sets = String(r); });
}

// 10 min fijos: pizarra (4) + pausa y logística (3) + cierre (3).
export const totalMinutes = plan => 10 + plan.wodMin + KEYS.reduce((a, k) => a + minutes(plan, k), 0);

export function estimateWodMinutes(text) {
  const t = text.match(/(?:cap|amrap|emom)\D{0,6}(\d+)|(\d+)\s*(?:min|')/i);
  return t ? +(t[1] || t[2]) : 15;
}

export function generate({ wodText, total = 60, wodMin, specific = 'auto', style = 'auto', date = todayISO(), workouts = [], library = [], index, goal = '' }) {
  const wod = wodText.split('\n').map(s => s.trim()).filter(Boolean);
  if (!wod.length) return null;
  const matched = Object.values(P).filter(p => wod.some(l => p.k.test(l)));
  const tech = matched.some(p => p.tech) || (matched.includes(P.pull) && HARD.test(wod.join(' ')));
  const need = (specific === 'si' && (matched.length > 0 || library.length > 0)) || (specific === 'auto' && ((tech && matched.length > 0) || (library.length > 0 && analyze(wod).tech)));
  const plan = { wod, matched, total: +total || 60, wodMin: +wodMin || estimateWodMinutes(wod.join(' ')), rounds: {}, esp: null, style, date, history: variantHistory(workouts), library, goal };

  // El ejercicio de la meta se reserva antes de llenar el resto.
  const found = goal ? chooseGoal(goal, library, date) : null;
  const seed = found ? [toItem(found, 1)] : [];
  if (seed.length) plan.esp = [...seed];

  build(plan, 'est', 0, index);
  const prep = Math.max(6, plan.total - 10 - minutes(plan, 'est') - plan.wodMin);
  const share = need || seed.length ? { act: 0.15, mov: 0.25, fort: 0.17, core: 0.13, esp: 0.3 } : { act: 0.2, mov: 0.35, fort: 0.25, core: 0.2 };
  if (need || seed.length) build(plan, 'esp', prep * share.esp, index, seed, need ? CNT.esp : seed.length);
  ['act', 'mov', 'fort', 'core'].forEach(k => build(plan, k, prep * share[k], index));

  // Ajusta rondas hasta acercarse a la duración de la clase.
  for (let g = 0; g < 40; g++) {
    const t = totalMinutes(plan);
    if (plan.total - t <= 2.5) break;
    const c = ['act', 'mov', 'fort', 'core', 'esp']
      .filter(k => plan[k] && plan.rounds[k] < 4 && t + minutes(plan, k) / plan.rounds[k] <= plan.total + 2)
      .sort((a, b) => plan.rounds[a] - plan.rounds[b]);
    if (!c.length) break;
    const k = c[0];
    plan.rounds[k]++;
    plan[k].forEach(x => { x.sets = String(plan.rounds[k]); });
  }
  return plan;
}
