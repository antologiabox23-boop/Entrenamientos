// Biblioteca por grupos, alimentada por las clases cargadas.
import { LIB, tipoOf } from './library.js';
import { PROG } from './progressions.js';
import { canonicalOf, baseOf } from './match.js';

export const GROUPS = ['Movilidad', 'Activación', 'Fortalecimiento', 'Core', 'Principales', 'Estiramiento'];
const LIB_MAP = Object.fromEntries(LIB.map(e => [e.id, e]));
const BY_TYPE = { movilidad: 'Movilidad', activacion: 'Activación', especifica: 'Activación', fortalecimiento: 'Fortalecimiento', principal: 'Principales', estiramiento: 'Estiramiento' };
const BY_SECTION = { 'Activación general': 'Activación', 'Movilidad': 'Movilidad', 'Fortalecimiento': 'Fortalecimiento', 'Core': 'Core', 'Activación específica': 'Activación', 'Técnica': 'Activación', 'WOD': 'Principales', 'Estiramiento': 'Estiramiento' };
export const SECTION_OF = { 'Movilidad': 'Movilidad', 'Activación': 'Activación general', 'Fortalecimiento': 'Fortalecimiento', 'Core': 'Core', 'Principales': 'WOD', 'Estiramiento': 'Estiramiento' };

const automaticGroup = (key, category) => {
  if (PROG[key]) return 'Principales';
  const e = LIB_MAP[key];
  if (e) return e.c === 'Core' ? 'Core' : BY_TYPE[tipoOf(e)];
  return GROUPS.includes(category) ? category : BY_SECTION[category] || 'Fortalecimiento';
};

// Quita "10", "5/5" o "3x" del principio para mostrar el nombre como se escribió.
const cleanName = s => String(s).replace(/^\s*\d+(\s*[/x-]\s*\d+)*\s*x?\s+/i, '').trim() || String(s);
const mostFrequent = list => {
  const n = new Map();
  list.forEach(x => n.set(x, (n.get(x) || 0) + 1));
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
};

export function buildLibrary(workouts, rows) {
  const map = new Map();
  const entry = c => {
    if (!map.has(c.key)) map.set(c.key, { key: c.key, name: c.name, known: c.known, pat: c.pat, uses: 0, last: '', variants: new Map(), rows: [], sections: [], names: [], override: '', label: '', items: 0, hiddenItems: 0 });
    return map.get(c.key);
  };
  workouts.forEach(w => {
    const planned = (w.items || []).some(i => i.planned);
    const seen = new Set();
    (w.items || []).forEach(i => {
      const c = canonicalOf(i.name);
      if (!c) return;
      const e = entry(c);
      e.variants.set(i.name, (e.variants.get(i.name) || 0) + 1);
      e.sections.push(i.category);
      e.names.push(i.merged || cleanName(i.name));
      if (i.group) e.override = i.group;
      if (i.label) e.label = i.label;
      e.items++;
      if (i.hidden) e.hiddenItems++;
      if (!planned && !seen.has(c.key)) { seen.add(c.key); e.uses++; if (w.date > e.last) e.last = w.date; }
    });
  });
  rows.forEach(r => {
    const c = canonicalOf(r.name);
    if (!c) return;
    const e = entry(c);
    e.rows.push(r);
    e.sections.push(r.category);
  });
  return [...map.values()].map(e => {
    const texts = [e.name, ...e.variants.keys(), ...e.names, ...e.rows.map(r => r.name)];
    // Oculto mientras no se vuelva a usar en una clase nueva.
    e.hidden = e.items > 0 && e.hiddenItems === e.items && !e.rows.length;
    if (e.label) e.name = e.label;
    else if (!e.known) e.name = mostFrequent(e.names) || e.rows[0]?.name || e.name;
    // En las filas de la biblioteca, una categoría con nombre de grupo es una elección manual.
    const chosen = e.override || e.rows.find(r => ['Core', 'Principales', 'Activación'].includes(r.category))?.category;
    const target = [mostFrequent(e.names), ...texts].find(t => t && canonicalOf(t)?.key === e.key) || e.name;
    return { ...e, target, group: chosen || automaticGroup(e.key, mostFrequent(e.sections)) };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

export const byGroup = list => GROUPS.map(group => ({ group, list: list.filter(x => x.group === group) })).filter(g => g.list.length);

// Cambios en las clases: devuelve solo las que se modificaron.
const rewrite = (workouts, change) => workouts.map(w => {
  let touched = false;
  const items = (w.items || []).map(i => { const n = change(i); if (n !== i) touched = true; return n; });
  return touched ? { ...w, items } : null;
}).filter(Boolean);

export const mergeChanges = (workouts, from, to) => rewrite(workouts, i => {
  if (canonicalOf(i.name)?.key !== from.key) return i;
  const { merged, own, group, label, hidden, ...rest } = i;
  return { ...rest, ...(baseOf(i.name).key !== to.key && { merged: to.target }), ...(to.override && { group: to.override }), ...(to.label && { label: to.label }) };
});

export const splitChanges = (workouts, entry, variant) => rewrite(workouts, i => {
  if (i.name !== variant) return i;
  const { merged, own, group, label, hidden, ...rest } = i;
  return baseOf(i.name).key === entry.key ? { ...rest, own: true } : rest;
});

export const groupChanges = (workouts, entry, group) => rewrite(workouts, i => canonicalOf(i.name)?.key === entry.key ? { ...i, group } : i);

const sameEntry = (entry, change) => i => canonicalOf(i.name)?.key === entry.key ? change(i) : i;

// Editar: cambia el nombre en la biblioteca y, si se pide, también el texto de las clases
// (conservando la cantidad escrita delante, por ejemplo "10 ").
export const renameChanges = (workouts, entry, name, rewriteText) => rewrite(workouts, sameEntry(entry, i => {
  if (!rewriteText) return { ...i, label: name };
  const { merged, own, label, ...rest } = i;
  const prefix = i.name.slice(0, i.name.length - cleanName(i.name).length);
  return { ...rest, name: prefix + name, label: name, group: entry.group };
}));
export const hideChanges = (workouts, entry) => rewrite(workouts, sameEntry(entry, i => ({ ...i, hidden: true })));
export const removeChanges = (workouts, entry) => workouts.map(w => {
  const items = (w.items || []).filter(i => canonicalOf(i.name)?.key !== entry.key);
  return items.length === (w.items || []).length ? null : { ...w, items };
}).filter(Boolean);

// Posibles duplicados: nombres casi iguales o con las mismas palabras (en español o inglés).
const IGNORE = new Set('con de del a la el en the with banda banded band miniband mini pvc db kb barra mancuerna kettlebell'.split(' '));
const SAME = { walk: 'caminata', squat: 'sentadilla', bridge: 'puente', glute: 'gluteo', lunge: 'zancada', raise: 'elevacion', hold: 'isometrico', row: 'remo' };
const words = name => (baseOf(name)?.key || '').replace(/^own:/, '').split(/[ _]/).filter(w => w && !IGNORE.has(w)).map(w => SAME[w] || w);
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
export const pairId = (a, b) => [a.key, b.key].sort().join('|');
export function suggestions(library, ignored = []) {
  const out = [];
  const list = library.map(e => ({ e, w: words(e.name) }));
  list.forEach((a, i) => list.slice(i + 1).forEach(b => {
    if ((a.e.known && b.e.known) || !a.w.length || !b.w.length || ignored.includes(pairId(a.e, b.e))) return;
    const shared = a.w.filter(w => b.w.includes(w)).length;
    const jaccard = shared / new Set([...a.w, ...b.w]).size;
    const x = [...a.w].sort().join(' '), y = [...b.w].sort().join(' ');
    if (jaccard >= 0.65 || 1 - distance(x, y) / Math.max(x.length, y.length) >= 0.8) out.push([a.e, b.e]);
  }));
  return out;
}
