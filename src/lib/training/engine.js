// Motor de selección: WOD -> necesidades -> ejercicios de la biblioteca (según sus fichas).
import { canonicalOf, norm } from './match.js';
import { daysBetween } from './dates.js';
import { variantOf, autoStyle } from './variants.js';
import { GEN, P } from './generatorData.js';

const has = (list, v) => Array.isArray(list) && list.includes(v);
const values = value => Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
const regionHas = (card, region) => values(card.region).includes(region);
const soft = c => c.use === 'Movilidad' || c.use === 'Estiramiento';
const SHOULDER = ['Hombros', 'Trapecio y espalda alta', 'Manguito rotador', 'Serrato anterior'];
const musclesOf = c => [c.primary, ...values(c.secondary)].filter(Boolean);
const hasMuscle = (c, names) => musclesOf(c).some(m => names.includes(m));

export const NEEDS = {
  tobillo: ['Movilidad de tobillo', (c, n) => soft(c) && (/ankle|tobillo/.test(n) || c.primary === 'Pantorrillas y tibial')],
  cadera: ['Movilidad de cadera', (c, n) => soft(c) && !regionHas(c, 'Tren superior') && (has(['Rotadores y flexores de cadera', 'Aductores', 'Glúteos'], c.primary) || /hip|cadera|90 90|cossack|frog|world|knee drop|baby|leg swing/.test(n))],
  hombro: ['Movilidad de hombro', (c, n) => soft(c) && (has(['Hombros', 'Manguito rotador'], c.primary) || /pass through|dislocac|shoulder|hombro/.test(n))],
  muneca: ['Movilidad de muñeca', (c, n) => soft(c) && /wrist|muneca/.test(n)],
  toracica: ['Movilidad torácica', (c, n) => /toracic|thoracic|open book|sky reach|cat cow/.test(n)],
  overhead: ['Estabilidad overhead', (c, n) => !soft(c) && (/overhead/.test(n) || (has(SHOULDER, c.primary) && has(['Estabilidad', 'Control'], c.objective)))],
  recepcion: ['Control de la recepción', (c, n) => !soft(c) && (/tempo|jump land|jump to split|split stance|balance|wall squat|drop lunge/.test(n) || (c.pattern === 'Sentadilla' && has(['Control', 'Técnica'], c.objective)))],
  especifica: ['Activación específica', (c, n, lifts) => has(['Activación específica', 'Activación'], c.use) && values(c.transfer).some(t => lifts.has(t))],
  posterior: ['Fortalecimiento de cadena posterior', c => c.use === 'Fortalecimiento' && hasMuscle(c, ['Glúteos', 'Isquiotibiales', 'Zona lumbar'])],
  traccion: ['Fortalecimiento de tracción', c => c.use === 'Fortalecimiento' && /^Tracción/.test(c.pattern)],
  empuje: ['Fortalecimiento de empuje', c => c.use === 'Fortalecimiento' && /^Empuje|Control escapular/.test(c.pattern)],
  pierna: ['Fortalecimiento de pierna', c => c.use === 'Fortalecimiento' && regionHas(c, 'Tren inferior') && hasMuscle(c, ['Cuádriceps', 'Glúteos', 'Aductores'])],
  agarre: ['Agarre', (c, n) => !soft(c) && (c.primary === 'Antebrazo y agarre' || c.secondary.includes('Antebrazo y agarre') || /hang/.test(n))],
  antiextension: ['Core anti-extensión', c => c.pattern === 'Core anti-extensión'],
  flexion: ['Core en flexión', c => c.pattern === 'Core flexión'],
  reactivo: ['Trabajo reactivo de tobillo', (c, n) => !soft(c) && /pogo|skipping|jumping jack|jump land/.test(n)]
};

export const MOVES = [
  { label: 'Snatch', re: /snatch|arranque/i, lifts: ['Snatch', 'Overhead Squat'], needs: ['tobillo', 'cadera', 'hombro', 'overhead', 'recepcion', 'especifica', 'posterior'], tech: true },
  { label: 'Overhead squat', re: /overhead squat|\bohs\b|sentadilla overhead/i, lifts: ['Overhead Squat', 'Snatch'], needs: ['tobillo', 'cadera', 'hombro', 'overhead', 'recepcion', 'especifica'], tech: true },
  { label: 'Clean', re: /clean|cargada/i, lifts: ['Clean', 'Front Squat'], needs: ['tobillo', 'cadera', 'muneca', 'recepcion', 'especifica', 'posterior'], tech: true },
  { label: 'Jerk / Press', re: /jerk|envi[oó]n|push press|shoulder press|strict press|overhead press|\bpress\b/i, lifts: ['Jerk / Press'], needs: ['hombro', 'toracica', 'overhead', 'especifica', 'empuje', 'antiextension'], tech: true },
  { label: 'Thruster / Wall ball', re: /thruster|wall ?ball/i, lifts: ['Thruster', 'Wall Ball', 'Front Squat'], needs: ['tobillo', 'cadera', 'hombro', 'especifica', 'pierna'] },
  { label: 'Sentadilla y zancadas', re: /squat|sentadilla|lunge|zancada|pistol|step|box jump/i, lifts: ['Back Squat', 'Front Squat', 'Air Squat', 'Pistol', 'Box Jump'], needs: ['tobillo', 'cadera', 'especifica', 'pierna'] },
  { label: 'Peso muerto / Swing', re: /dead ?lift|peso muerto|swing/i, lifts: ['Deadlift', 'Kettlebell Swing'], needs: ['cadera', 'especifica', 'posterior', 'antiextension'] },
  { label: 'Tracciones', re: /pull ?-?up|dominada|chest to bar|c2b|muscle ?-?up|rope climb/i, lifts: ['Pull-up', 'Muscle-up', 'Rope Climb'], needs: ['hombro', 'especifica', 'traccion', 'agarre'], tech: true },
  { label: 'Toes to bar', re: /toes|t2b|knees? to elbow/i, lifts: ['Toes to Bar'], needs: ['hombro', 'especifica', 'flexion', 'agarre'], tech: true },
  { label: 'Push-ups / Burpees', re: /push ?-?ups?\b|burpee|\bdips?\b/i, lifts: ['Push-up', 'Burpee'], needs: ['muneca', 'especifica', 'antiextension'] },
  { label: 'Parada de manos', re: /hspu|handstand|wall walk/i, lifts: ['HSPU / Handstand'], needs: ['hombro', 'muneca', 'overhead', 'especifica', 'antiextension'], tech: true },
  { label: 'Carrera / Remo', re: /\brun\b|carrera|(?<!ring )(?<!gorilla )\brow\b|remo|bike|\bski\b/i, lifts: ['Carrera / Remo'], needs: ['tobillo', 'reactivo'] },
  { label: 'Double under', re: /double ?under|\bdu\b|salto(s)? doble/i, lifts: ['Double Under'], needs: ['tobillo', 'reactivo'] }
];

export function analyze(wod) {
  const moves = MOVES.filter(m => wod.some(l => m.re.test(l)));
  return { moves, lifts: new Set(moves.flatMap(m => m.lifts)), needs: [...new Set(moves.flatMap(m => m.needs))], tech: moves.some(m => m.tech) };
}

// Candidatos: los ejercicios con ficha revisada, con la última vez que se usaron (o planificaron).
export function candidates(library, cardOf, workouts) {
  const last = new Map();
  workouts.forEach(w => (w.items || []).forEach(i => { const k = canonicalOf(i.name)?.key; if (k && (!last.has(k) || w.date > last.get(k))) last.set(k, w.date); }));
  return library.flatMap(e => { const card = cardOf(e); return card ? [{ key: e.key, name: e.name, card, last: last.get(e.key) || '' }] : []; });
}

const FITS = {
  act: c => c.use === 'Activación',
  mov: c => c.use === 'Movilidad',
  esp: (c, lifts) => c.use === 'Activación específica' || (c.use === 'Activación' && c.transfer.some(t => lifts.has(t))),
  fort: c => c.use === 'Fortalecimiento' && !regionHas(c, 'Core'),
  core: c => c.use === 'Core' || (c.use === 'Fortalecimiento' && regionHas(c, 'Core') && c.primary === 'Abdomen y oblicuos'),
  est: c => c.use === 'Estiramiento'
};

const BASE = [...GEN.act, ...GEN.mov, ...GEN.est, ...GEN.core, ...Object.values(P).flatMap(p => [...(p.mov || []), ...(p.fort || []), ...(p.esp || []), ...(p.est || [])])];
export function dose(name, card) {
  if (card.use === 'Estiramiento') return /lado|pigeon|cuadricep|samson/i.test(name) ? '30 segundos por lado' : '30 segundos';
  const known = variantOf(name)?.reps || BASE.find(x => norm(x[0]) === norm(name))?.[2];
  if (known) return known;
  const n = norm(name);
  if (/hold|plank|plancha|hang|\bsit$|isometric|rack/.test(n)) return '20 segundos';
  if (/run|caminata|marcha|skipping|jumping|pogo|mountain|crawl|walk|desplazamiento/.test(n)) return '30 segundos';
  if (card.pattern === 'Zancada o unilateral' || /90 90|cossack|leg swing|world|open book|cars|toracica/.test(n)) return '6 por lado';
  return card.use === 'Movilidad' ? '8' : '10';
}

const covered = (need, x, lifts) => {
  const rule = NEEDS[need];
  return Boolean(rule && rule[1](x.card, norm(x.name), lifts));
};

export function familiesOf(list, rows) {
  const keys = new Set(rows.map(r => canonicalOf(r.desc)?.key));
  return new Set(list.filter(x => keys.has(x.key) && x.card.family).map(x => x.card.family));
}

// Elige el ejercicio que más necesidades nuevas cubre, transfiere al WOD y lleva más sin usarse.
export function choose(section, { list, wod, style, chosen, inSection, skip, date, seen = [] }) {
  const { lifts, needs } = analyze(wod);
  // Al cambiar un ejercicio se busca otro con el mismo enfoque y que no haya salido antes en ese renglón.
  const shown = new Set(seen.map(n => canonicalOf(n)?.key));
  const current = skip && list.find(x => x.key === canonicalOf(skip.desc)?.key);
  const focus = current ? needs.filter(n => covered(n, current, lifts)) : [];
  const alike = x => !current ? 0
    : (x.card.pattern && x.card.pattern === current.card.pattern ? 8 : 0)
    + (x.card.primary && x.card.primary === current.card.primary ? 8 : 0)
    + focus.filter(n => covered(n, x, lifts)).length * 6;
  const used = new Set([...chosen, skip].filter(Boolean).map(x => canonicalOf(x.desc)?.key));
  const picked = list.filter(x => used.has(x.key));
  // En una clase no entran dos ejercicios de la misma familia.
  const taken = familiesOf(list, chosen.filter(x => x !== skip));
  const open = needs.filter(n => !picked.some(x => covered(n, x, lifts)));
  const muscles = new Set(list.filter(x => inSection.some(r => canonicalOf(r.desc)?.key === x.key)).map(x => x.card.primary));
  const wanted = style === 'auto' || !style ? autoStyle(wod.join('\n')) : style;
  const score = x => {
    const c = x.card, v = (section === 'fort' || section === 'core') && variantOf(x.name);
    const transferHits = values(c.transfer).filter(t => lifts.has(t)).length;
    const age = x.last ? Math.max(0, Math.abs(daysBetween(x.last, date))) : 999;
    // Rotación explícita: los nunca usados tienen oportunidad real; los recientes
    // quedan temporalmente penalizados sin excluirse de forma permanente.
    const recency = !x.last ? 12
      : age <= 7 ? -18
      : age <= 14 ? -12
      : age <= 30 ? -6
      : age <= 45 ? -2 : 1;
    const coverage = open.filter(n => covered(n, x, lifts)).length;
    const regionBalance = values(c.region).some(r => r === 'Core') && section === 'fort' ? -5 : 0;
    return coverage * 10
      + Math.min(3, transferHits) * 4
      + recency
      - (c.demand === 'Alta' ? 5 : 0)
      - (muscles.has(c.primary) ? 3 : 0)
      - (v && wanted !== 'mixto' && v.style !== wanted ? 2 : 0)
      + regionBalance
      + alike(x)
      + Math.random() * 1.5;
  };
  const best = list.filter(x => !used.has(x.key) && !shown.has(x.key) && !taken.has(x.card.family) && FITS[section](x.card, lifts)).map(x => [score(x), x]).sort((a, b) => b[0] - a[0])[0];
  return best ? [best[1].name, 1, dose(best[1].name, best[1].card)] : null;
}

// Gesto al que apunta el ejercicio meta, según su nombre. El entrenador puede cambiarlo.
const SKILLS = [
  ['Muscle-up', /muscle ?up/], ['Rope Climb', /rope climb|trepa/], ['Toes to Bar', /toes|t2b/], ['Pull-up', /pull ?up|chin ?up|dominada|chest to bar|c2b/],
  ['HSPU / Handstand', /hspu|handstand|wall walk|parada de manos/], ['Double Under', /double ?under|doble (cuerda|salto)|salto doble/],
  ['Overhead Squat', /overhead squat|\bohs\b/], ['Snatch', /snatch|arranque/], ['Clean', /clean|cargada/], ['Thruster', /thruster/], ['Wall Ball', /wall ?ball/],
  ['Jerk / Press', /jerk|envion|press/], ['Pistol', /pistol/], ['Front Squat', /front squat|sentadilla frontal/], ['Back Squat', /back squat|sentadilla trasera/],
  ['Air Squat', /air squat|sentadilla libre/], ['Deadlift', /dead ?lift|peso muerto/], ['Kettlebell Swing', /swing/], ['Box Jump', /box jump|salto (al|a) cajon/],
  ['Burpee', /burpee/], ['Push-up', /push ?up|flexion/], ['Carrera / Remo', /\brun\b|carrera|\brow\b|remo\b/]
];
export const skillOf = name => SKILLS.find(([, re]) => re.test(norm(name)))?.[0] || '';

// Meta activa: ejercicios de preparación cuya ficha transfiere a ella.
export const supports = (card, goal) => Boolean(card?.transfer?.includes(goal)) && card.use !== 'Principales' && !soft(card);

export function goalRows(goal, rows, list) {
  return rows.map(r => list.find(x => x.key === canonicalOf(r.desc)?.key)).filter(x => x && supports(x.card, goal)).map(x => x.name);
}

// El que lleva más tiempo sin usarse; primero activación, luego el resto.
export function chooseGoal(goal, list, date) {
  const rank = x => (/^Activación/.test(x.card.use) ? 100 : 0)
    + (x.last ? Math.min(Math.abs(daysBetween(x.last, date)), 45) : 45)
    - (x.card.demand === 'Alta' ? 20 : 0)
    + Math.random() * 3;
  const best = list.filter(x => supports(x.card, goal)).map(x => [rank(x), x]).sort((a, b) => b[0] - a[0])[0];
  return best ? [best[1].name, 1, dose(best[1].name, best[1].card)] : null;
}

// Relación entre el WOD y lo elegido: qué ejercicio cubre cada necesidad.
export function coverage(wod, rows, list) {
  const { moves, needs, lifts } = analyze(wod);
  const items = rows.map(r => list.find(x => x.key === canonicalOf(r.desc)?.key)).filter(Boolean);
  return { moves: moves.map(m => m.label), needs: needs.map(n => ({ id: n, label: NEEDS[n][0], by: items.filter(x => covered(n, x, lifts)).map(x => x.name) })) };
}
