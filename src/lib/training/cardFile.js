// Importar y exportar fichas. Traduce los nombres del archivo a las listas de la app.
import { USES, PATTERNS, REGIONS, MUSCLES, OBJECTIVES, DEMANDS, LIFTS } from './cards.js';
import { norm, baseOf } from './match.js';

const PATTERN_MAP = { 'bisagra y flexion segmentaria de columna': 'Bisagra', 'rotacion externa de hombro': 'Rotación de hombro', 'control escapular en empuje': 'Control escapular' };
const MUSCLE_MAP = {
  'tibial anterior': ['Pantorrillas y tibial'], 'pantorrillas y tibial anterior': ['Pantorrillas y tibial'], 'pantorrillas soleo y o gastrocnemio': ['Pantorrillas y tibial'],
  'pantorrillas soleo y gastrocnemio': ['Pantorrillas y tibial'], 'pantorrillas': ['Pantorrillas y tibial'], 'musculos intrinsecos del pie': ['Pantorrillas y tibial'],
  'cuadriceps y gluteos': ['Cuádriceps', 'Glúteos'], 'deltoides': ['Hombros'], 'flexores de cadera': ['Rotadores y flexores de cadera'],
  'gluteo medio y otros abductores de cadera': ['Glúteos'], 'gluteo mayor': ['Glúteos']
};
const LIFT_MAP = {
  'clean jerk': ['Clean', 'Jerk / Press'], 'handstand push up': ['HSPU / Handstand'], 'handstand walk': ['HSPU / Handstand'], 'wall walk': ['HSPU / Handstand'],
  'toes to bar': ['Toes to Bar'], 'run': ['Carrera / Remo'], 'row remo': ['Carrera / Remo'], 'pistol squat': ['Pistol']
};
const unique = list => [...new Set(list)];
const find = (list, value) => list.find(x => norm(x) === norm(value)) || '';
const muscles = value => find(MUSCLES, value) ? [find(MUSCLES, value)] : MUSCLE_MAP[norm(value)] || [];
const lifts = value => find(LIFTS, value) ? [find(LIFTS, value)] : LIFT_MAP[norm(value)] || [];

export const isCardFile = data => Array.isArray(data) && data.some(x => x && x.ejercicio);

// Familia, variantes, secuencia y funciones: [nombre en la app, nombre en el archivo].
const EXTRA = [['family', 'familia'], ['master', 'nombre_maestro'], ['aliases', 'alias'], ['variants', 'variantes'], ['sequence', 'secuencia'], ['mainFunction', 'funcion_principal'], ['otherFunctions', 'funciones_secundarias']];
const filled = value => Array.isArray(value) ? value.length > 0 : Boolean(value);
const copy = (source, from, to) => Object.fromEntries(EXTRA.filter(k => filled(source[k[from]])).map(k => [k[to], source[k[from]]]));

export function fromFile(item) {
  const [primary = '', ...extra] = muscles(item.musculo_principal);
  const pattern = find(PATTERNS, item.patron) || PATTERN_MAP[norm(item.patron)] || '';
  return {
    use: find(USES, item.uso_sugerido) || 'Fortalecimiento',
    pattern,
    joint: item.accion_articular || (pattern && norm(pattern) !== norm(item.patron) ? item.patron : ''),
    region: find(REGIONS, item.region),
    primary,
    secondary: unique([...extra, ...(item.musculos_secundarios || []).flatMap(muscles)]).filter(m => m !== primary),
    objective: find(OBJECTIVES, item.objetivo),
    demand: find(DEMANDS, item.exigencia),
    transfer: unique((item.transferencia_alta_a || []).flatMap(lifts)),
    capacities: item.capacidades || [],
    note: item.revision?.observacion || '',
    ...copy(item, 1, 0)
  };
}

// Qué ficha y bajo qué clave se guarda cada renglón. Los nombres que la app agruparía quedan aparte.
export function planImport(data) {
  const items = data.filter(x => x?.ejercicio?.trim()).map(x => ({ name: x.ejercicio.trim().replace(/\.$/, ''), card: fromFile(x) }));
  const groups = new Map();
  items.forEach(i => { const k = baseOf(i.name)?.key; if (k) groups.set(k, [...(groups.get(k) || []), i]); });
  groups.forEach(list => {
    const main = [...list].sort((a, b) => norm(a.name.replace(/\(.*?\)/g, '')).length - norm(b.name.replace(/\(.*?\)/g, '')).length)[0];
    list.forEach(i => { if (i !== main && norm(i.name) !== norm(main.name)) i.card.own = true; });
  });
  return items;
}

export const toFile = (library, cardOf) => library.map((e, n) => {
  const { card, reviewed } = cardOf(e);
  return {
    id: n + 1, ejercicio: e.name, uso_sugerido: card.use, patron: card.pattern, accion_articular: card.joint || '', region: card.region,
    musculo_principal: card.primary, musculos_secundarios: card.secondary, objetivo: card.objective, exigencia: card.demand,
    transferencia_alta_a: card.transfer, capacidades: card.capacities || [],
    revision: { estado: reviewed ? 'Revisada' : 'Propuesta de la app', ...(card.note && { observacion: card.note }) },
    ...copy(card, 0, 1)
  };
});
