// Ficha de cada ejercicio con listas fijas. La app propone y el entrenador revisa.
import { LIB, tipoOf } from './library.js';
import { norm, baseOf } from './match.js';

export const USES = ['Movilidad', 'Activación', 'Fortalecimiento', 'Core', 'Activación específica', 'Principales', 'Estiramiento'];
export const PATTERNS = ['Sentadilla', 'Bisagra', 'Zancada o unilateral', 'Empuje horizontal', 'Empuje vertical', 'Tracción horizontal', 'Tracción vertical', 'Levantamiento olímpico', 'Core anti-extensión', 'Core anti-rotación', 'Core flexión', 'Core rotación', 'Locomoción', 'Movilidad articular', 'Control escapular', 'Abducción de cadera', 'Flexión plantar de tobillo', 'Salto reactivo', 'Extensión de columna', 'Posición de rack', 'Rotación de hombro'];
export const REGIONS = ['Tren inferior', 'Tren superior', 'Core', 'Cuerpo completo'];
export const MUSCLES = ['Cuádriceps', 'Isquiotibiales', 'Glúteos', 'Aductores', 'Rotadores y flexores de cadera', 'Pantorrillas y tibial', 'Dorsales', 'Trapecio y espalda alta', 'Zona lumbar', 'Pecho', 'Hombros', 'Bíceps', 'Tríceps', 'Antebrazo y agarre', 'Abdomen y oblicuos', 'Manguito rotador', 'Serrato anterior'];
export const OBJECTIVES = ['Movilidad', 'Control', 'Estabilidad', 'Fuerza', 'Potencia', 'Técnica', 'Resistencia'];
export const DEMANDS = ['Baja', 'Media', 'Alta'];
// Solo se guardan los levantamientos o gestos con transferencia alta.
export const LIFTS = ['Snatch', 'Overhead Squat', 'Clean', 'Front Squat', 'Back Squat', 'Jerk / Press', 'Deadlift', 'Thruster', 'Wall Ball', 'Pistol', 'Pull-up', 'Muscle-up', 'HSPU / Handstand', 'Toes to Bar', 'Double Under', 'Carrera / Remo', 'Kettlebell Swing', 'Box Jump', 'Air Squat', 'Push-up', 'Burpee', 'Rope Climb'];

const CU = 'Cuádriceps', IS = 'Isquiotibiales', GL = 'Glúteos', AD = 'Aductores', CA = 'Rotadores y flexores de cadera', PA = 'Pantorrillas y tibial', DO = 'Dorsales', TR = 'Trapecio y espalda alta', LU = 'Zona lumbar', PE = 'Pecho', HO = 'Hombros', BI = 'Bíceps', TC = 'Tríceps', AG = 'Antebrazo y agarre', AB = 'Abdomen y oblicuos';
const INF = 'Tren inferior', SUP = 'Tren superior', MID = 'Core', ALL = 'Cuerpo completo';
const SQ = ['Back Squat', 'Front Squat'], DEEP = ['Snatch', 'Overhead Squat', 'Clean', 'Front Squat'];

// [expresión, patrón, región, músculo principal, secundarios, transferencia alta, acción articular]. Gana la primera que coincida.
const R = [
  [/knee drop/, 'Movilidad articular', INF, CA, [GL], ['Snatch', 'Overhead Squat', 'Clean', ...SQ], 'Rotación interna de cadera'],
  [/90 90|hip car|hip airplane|russian baby|frog/, 'Movilidad articular', INF, CA, [GL, AD], DEEP, 'Rotación de cadera'],
  [/cossack|aductor|adductor/, 'Movilidad articular', INF, AD, [GL], ['Snatch', 'Overhead Squat'], 'Abducción de cadera'],
  [/ankle|tobillo/, 'Movilidad articular', INF, PA, [], DEEP, 'Dorsiflexión de tobillo'],
  [/tibial/, 'Movilidad articular', INF, PA, [], [], 'Dorsiflexión de tobillo'],
  [/downward dog/, 'Movilidad articular', ALL, HO, [IS, AB], [], ''],
  [/leg switch/, 'Movilidad articular', INF, CA, [GL], [], 'Rotación de cadera'],
  [/wrist|muneca/, 'Movilidad articular', SUP, AG, [], ['Clean', 'Front Squat'], 'Extensión de muñeca'],
  [/front rack/, 'Movilidad articular', SUP, DO, [TC, HO], ['Clean', 'Front Squat', 'Thruster'], 'Flexión de hombro en front rack'],
  [/pass ?through|dislocat|wall slide/, 'Movilidad articular', SUP, HO, [TR, PE], ['Snatch', 'Overhead Squat', 'Jerk / Press'], 'Flexión y rotación de hombro'],
  [/thoracic|toracic|open book|sky reach/, 'Movilidad articular', SUP, TR, [AB], ['Snatch', 'Overhead Squat'], 'Rotación torácica'],
  [/world|inchworm|cat camel|samson|leg swing|hamstring walk/, 'Movilidad articular', ALL, CA, [IS, HO], [], ''],
  [/snatch balance|drop snatch/, 'Levantamiento olímpico', ALL, CU, [HO, GL], ['Snatch', 'Overhead Squat']],
  [/snatch|arranque/, 'Levantamiento olímpico', ALL, GL, [IS, TR, HO], ['Snatch']],
  [/clean.*jerk|cargada y envion/, 'Levantamiento olímpico', ALL, GL, [CU, HO, TR], ['Clean', 'Jerk / Press']],
  [/clean|cargada|high pull/, 'Levantamiento olímpico', ALL, GL, [IS, TR, CU], ['Clean']],
  [/ground to overhead/, 'Levantamiento olímpico', ALL, HO, [GL, LU], ['Snatch', 'Clean']],
  [/squat jack|jump|salto|bound/, 'Sentadilla', INF, CU, [GL, PA], []],
  [/thruster/, 'Sentadilla', ALL, CU, [GL, HO, TC], ['Thruster', 'Wall Ball']],
  [/wall ?ball/, 'Sentadilla', ALL, CU, [GL, HO], ['Wall Ball']],
  [/jerk|dip drive|push press/, 'Empuje vertical', ALL, HO, [TC, CU], ['Jerk / Press', 'Thruster']],
  [/hspu|handstand|wall walk|pike/, 'Empuje vertical', SUP, HO, [TC, AB], ['HSPU / Handstand']],
  [/bench|banca|push ?up|flexion(es)? de pecho/, 'Empuje horizontal', SUP, PE, [TC, HO], []],
  [/\bdips?\b|support hold/, 'Empuje vertical', SUP, TC, [PE, HO], ['Muscle-up']],
  [/press/, 'Empuje vertical', SUP, HO, [TC], ['Jerk / Press']],
  [/muscle ?up|false grip/, 'Tracción vertical', SUP, DO, [BI, TC, AG], ['Muscle-up']],
  [/scap(ular)? pull|\bkip|dead hang/, 'Tracción vertical', SUP, DO, [TR, AG], ['Pull-up', 'Toes to Bar']],
  [/pull ?up|chin ?up|dominada|chest to bar|c2b|rope climb/, 'Tracción vertical', SUP, DO, [BI, AG], ['Pull-up', 'Muscle-up']],
  [/toes|t2b|knees? to elbow|knee raise/, 'Core flexión', MID, AB, [DO, AG], ['Toes to Bar']],
  [/pull apart|rot(acion)? ext|rotacion externa|prone|y raise|scap(ular)? retra|face pull/, 'Tracción horizontal', SUP, TR, [HO], ['Snatch', 'Jerk / Press']],
  [/pull ?over/, 'Tracción vertical', SUP, DO, [PE, AB], ['Pull-up']],
  [/ring row|gorilla|remo (con|en)|\brows?\b.*(ring|db|kb)|(ring|db|kb|bent).*\brows?\b/, 'Tracción horizontal', SUP, DO, [TR, BI], ['Pull-up']],
  [/double under|single under|pogo|skipping|saltar (la )?cuerda|jumping jack/, 'Locomoción', INF, PA, [HO], ['Double Under']],
  [/\brun|carrera|\brow\b|remo|bike|\bski|burpee|shuttle|crawl|crab/, 'Locomoción', ALL, CU, [GL, PA], ['Carrera / Remo']],
  [/pallof|bird dog/, 'Core anti-rotación', MID, AB, [LU], []],
  [/side plank|plancha lateral|lateral plank|suitcase/, 'Core anti-rotación', MID, AB, [GL, HO], []],
  [/russian twist|turkish|wood ?chop/, 'Core rotación', MID, AB, [CA], []],
  [/sit ?up|crunch|flutter|scissor|bicycle/, 'Core flexión', MID, AB, [CA], []],
  [/v ?up|leg raise|\bl ?sit/, 'Core flexión', MID, AB, [CA], ['Toes to Bar']],
  [/arch|superman|back extension|jefferson/, 'Bisagra', MID, LU, [GL, IS], ['Deadlift']],
  [/hollow/, 'Core anti-extensión', MID, AB, [CA], ['Toes to Bar', 'Pull-up']],
  [/plank|plancha|dead bug|mountain/, 'Core anti-extensión', MID, AB, [HO], []],
  [/pistol/, 'Zancada o unilateral', INF, CU, [GL], ['Pistol']],
  [/lunge|zancada|split|bulgar|step/, 'Zancada o unilateral', INF, CU, [GL, AD], []],
  [/overhead squat|\bohs\b|sentadilla overhead/, 'Sentadilla', ALL, CU, [HO, GL, TR], ['Snatch', 'Overhead Squat']],
  [/front squat|goblet|sentadilla frontal/, 'Sentadilla', INF, CU, [GL, AB], ['Front Squat', 'Clean', 'Thruster']],
  [/soleo|soleus|calf|pantorrilla/, 'Sentadilla', INF, PA, [], ['Double Under']],
  [/wall sit/, 'Sentadilla', INF, CU, [GL], []],
  [/squat|sentadilla/, 'Sentadilla', INF, CU, [GL], SQ],
  [/hip thrust|bridge|puente|glute|abduc|lateral walk|monster|miniband|patada/, 'Bisagra', INF, GL, [IS], ['Deadlift', 'Back Squat']],
  [/rdl|rumano|romanian|good morning|una pierna|single leg/, 'Bisagra', INF, IS, [GL, LU], ['Deadlift', 'Clean', 'Snatch']],
  [/swing/, 'Bisagra', ALL, GL, [IS, LU, HO], ['Deadlift']],
  [/dead ?lift|peso muerto/, 'Bisagra', INF, IS, [GL, LU], ['Deadlift', 'Clean', 'Snatch']],
  [/farmer|carry|cargar/, 'Locomoción', ALL, AG, [TR, AB], []]
];

const STRETCH = [[/cuadricep|quad/, CU, INF], [/isquio|hamstring/, IS, INF], [/pantorrilla|calf|soleo|soleus|tibial/, PA, INF], [/aductor|adductor/, AD, INF], [/glute/, GL, INF], [/flexor|cadera|hip/, CA, INF], [/dorsal|lat /, DO, SUP], [/pecto|pec /, PE, SUP], [/tricep/, TC, SUP], [/bicep/, BI, SUP], [/antebrazo|forearm|muneca/, AG, SUP], [/hombro|shoulder/, HO, SUP], [/lumbar|nino|child|cobra|twist|columna/, LU, MID]];
const BY_PATTERN = { bisagra: [/dead ?lift/, 'Bisagra'], sentadilla: [/squat/, 'Sentadilla'], empuje: [/press/, 'Empuje vertical'], traccion: [/ring row/, 'Tracción horizontal'], core: [/plank/, 'Core anti-extensión'], mono: [/\brun\b/, 'Locomoción'], movilidad: [/world/, 'Movilidad articular'] };
const LIB_MAP = Object.fromEntries(LIB.map(e => [e.id, e]));

const useOf = entry => {
  const lib = LIB_MAP[entry.key];
  if (entry.group === 'Activación') return lib && tipoOf(lib) === 'especifica' ? 'Activación específica' : 'Activación';
  return USES.includes(entry.group) ? entry.group : 'Fortalecimiento';
};

export function proposeCard(entry) {
  const use = useOf(entry);
  const text = norm([entry.name, ...(entry.variants?.keys() || [])].join(' | ')) + ' ';
  const name = norm(entry.name) + ' ';
  const find = list => list.find(r => r[0].test(name)) || list.find(r => r[0].test(text));
  const lib = LIB_MAP[entry.key];
  const soft = use === 'Movilidad' || use === 'Estiramiento';
  const base = { use, pattern: '', joint: '', region: '', primary: '', secondary: [], objective: '', demand: '', transfer: [] };
  base.objective = { Movilidad: 'Movilidad', 'Activación': 'Control', Core: 'Estabilidad', 'Activación específica': 'Técnica', Principales: 'Resistencia', Estiramiento: 'Movilidad' }[use] || 'Fuerza';
  base.demand = soft || use === 'Activación' || use === 'Activación específica' ? 'Baja' : use === 'Principales' ? 'Alta' : 'Media';
  if (use === 'Estiramiento') {
    const s = find(STRETCH);
    return { ...base, pattern: 'Movilidad articular', primary: s?.[1] || '', region: s?.[2] || '' };
  }
  const rule = find(R) || (lib && BY_PATTERN[lib.p] && R.find(r => r[1] === BY_PATTERN[lib.p][1] && r[0].test(BY_PATTERN[lib.p][0].source.replace(/\\b| \?/g, ''))));
  if (!rule) return base;
  const [, pattern, region, primary, secondary, transfer, joint = ''] = rule;
  return { ...base, pattern, region, primary, secondary: secondary.filter(m => m !== primary), transfer, joint };
}

// La ficha guardada sigue al ejercicio aunque se renombre o se unifique.
export function savedCard(entry, cards) {
  const keys = [entry.key, ...[...(entry.variants?.keys() || [])].map(v => baseOf(v)?.key)];
  const key = keys.find(k => k && cards[k]);
  return key ? cards[key] : null;
}

export const groupOfUse = use => use === 'Activación específica' ? 'Activación' : use;
