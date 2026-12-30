// Variantes de fortalecimiento y core. Para añadir una: [nombre, reps, estilo, otras formas de escribirlo].
// estilo: 'iso' = sostenido o controlado, 'din' = dinámico.
import { norm } from './match.js';
import { daysBetween, todayISO } from './dates.js';

export const FAMILIES = {
  core: {
    plancha: [['Plank Hold', '30 segundos', 'iso', 'plancha|low plank hold'], ['Plank Jacks', '20', 'din'], ['Plank Shoulder Taps', '20', 'din', 'plancha con toque de hombro'], ['Military Plank', '10', 'din', 'army plank'], ['Plank to Toe Touches', '10', 'din', 'spider plank'], ['Quadruped to Plank', '12', 'din'], ['Reverse Plank', '20 segundos', 'iso', 'reverse plank alternate knee tucks']],
    lateral: [['Side Plank Hold', '20 segundos por lado', 'iso', 'side plank|plancha lateral|lateral plank'], ['Side Plank Reach', '6 por lado', 'din']],
    hollow: [['Hollow Hold', '20 segundos', 'iso'], ['Hollow Rocks', '12', 'din', 'hollow rock'], ['Hollow Flutter Kicks', '20', 'din', 'flutter kicks']],
    abdominal: [['AbMat Sit-ups', '15', 'din', 'sit ups|abdominales'], ['Slow Candle Crunches', '12', 'iso', 'candle crunches'], ['Disc Turkish Sit-ups', '10', 'din', 'turkish sit up']],
    vup: [['V-ups alternados', '12', 'din', 'v ups|v up'], ['Knees to Elbow', '12', 'din', 'knees to elbows']],
    piernas: [['Leg Raises', '15', 'din', 'leg raise'], ['Alternate Bicycles', '20', 'din', 'bicycle crunches'], ['Hollow Lateral Scissors', '20', 'din', 'lateral scissors']],
    antirotacion: [['Dead Bug', '6 por lado', 'iso'], ['Bird Dog con pausa', '6 por lado', 'iso', 'bird dog'], ['Pallof Press con banda', '8 por lado', 'iso', 'pallof']],
    rotacion: [['Russian Twist', '20', 'din', 'kb russian twist|ball russian twist']],
    espalda: [['Arch Hold', '20 segundos', 'iso'], ['Arch Rocks', '15', 'din', 'arch rock'], ['Back Extension', '12', 'din', 'superman|extension de espalda|arch back extension']]
  },
  fort: {
    bisagra: [['KB Swings', '12', 'din', 'kb american swing|kb swing'], ['KB Deadlift', '10', 'iso', 'peso muerto con kb'], ['DB Hip Thrust', '12', 'iso', 'hip thrust'], ['Glute Bridge', '12', 'iso', 'puente de gluteo'], ['Peso muerto rumano a una pierna', '6 por lado', 'iso', 'single leg deadlift'], ['Banded Good Morning', '12', 'iso', 'good morning']],
    sentadilla: [['Goblet Squat con pausa', '8', 'iso', 'goblet squat'], ['KB Tempo Squats', '8', 'iso', 'tempo squat'], ['KB Jump Squats', '10', 'din', 'jump squats|squat jumps'], ['DB Bulgarian Split Squats', '8 por lado', 'iso', 'bulgarian|bulgara']],
    zancada: [['Reverse Lunges', '8 por lado', 'iso', 'zancada atras'], ['Drop Lunges', '16', 'din', 'drop lunge'], ['Walking Lunges', '16', 'din', 'lunges'], ['DB Box Step-ups', '8 por lado', 'iso', 'step up']],
    empuje: [['Yoga Push-ups', '10', 'iso', 'yoga push up'], ['Hand Release Push-ups', '10', 'din'], ['Banded Push-ups', '12', 'din'], ['Scapular Push-ups', '10', 'iso', 'scapular push up']],
    traccion: [['Ring Rows', '10', 'din', 'remo en anillas'], ['KB Gorilla Row', '12', 'din', 'gorilla row'], ['Scapular Pull-ups', '8', 'iso', 'scapular pull up'], ['Prone Y Raises', '10', 'iso', 'y raise']]
  }
};

// Familias que el propio WOD ya carga: se dejan de últimas.
const TAXED = [
  ['bisagra', /dead ?lift|peso muerto|swing|clean|snatch|cargada/i], ['sentadilla', /squat|sentadilla|wall ?ball|thruster/i],
  ['zancada', /lunge|zancada|step|box/i], ['empuje', /push|press|jerk|hspu|handstand|dip|wall walk|burpee|bench/i],
  ['traccion', /pull|chest to bar|muscle|rope|row\b(?<!cal row)/i], ['vup', /toes|t2b|knees|v-?up|l[- ]?sit/i],
  ['piernas', /toes|t2b|leg raise|l[- ]?sit/i], ['abdominal', /sit-?up|abdominal/i], ['plancha', /plank|plancha|burpee|wall walk/i]
];

// 'din' si el WOD es de cargas o técnica; 'iso' si es metabólico; si no, mixto.
export function autoStyle(wodText) {
  const t = wodText.toLowerCase();
  if (/complex|1 ?rm|\d ?%|fuerza|heavy|pesad|every \d+ ?(s|sec|seg)/.test(t)) return 'din';
  if (/amrap|emom|for time|tabata|rondas|rounds|\brun\b|\brow\b|burpee|double under/.test(t)) return 'iso';
  return 'mixto';
}

const clean = s => norm(s).replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').trim();
const ALL = Object.entries(FAMILIES).flatMap(([section, families]) => Object.entries(families).flatMap(([family, list]) =>
  list.map(([name, reps, style, other]) => ({ section, family, name, reps, style, words: [name, ...(other || '').split('|')].map(clean).filter(Boolean) }))));

// Reconoce la variante escrita (gana la coincidencia más larga).
export function variantOf(text) {
  const t = ` ${clean(text)} `;
  let best = null, size = 0;
  ALL.forEach(v => v.words.forEach(w => { if (w.length > size && t.includes(` ${w} `)) { best = v; size = w.length; } }));
  return best;
}

// Última vez de cada variante y familia. Cuenta también lo planificado, para no repetir entre clases seguidas.
export function variantHistory(workouts) {
  const names = new Map(), families = new Map();
  const keep = (m, k, date) => { if (!m.has(k) || date > m.get(k)) m.set(k, date); };
  workouts.forEach(w => (w.items || []).forEach(i => {
    const v = variantOf(i.name);
    if (v) { keep(names, v.name, w.date); keep(families, v.family, w.date); }
  }));
  return { names, families };
}

export function pickVariant(section, { wod, style, history, chosen, skip, date = todayISO(), seen = [] }) {
  const text = wod.join('\n');
  const taxed = new Set(TAXED.filter(([, re]) => re.test(text)).map(([f]) => f));
  const picked = chosen.map(x => variantOf(x.desc)).filter(Boolean);
  const current = skip && variantOf(skip.desc);
  const shown = new Set(seen.map(n => variantOf(n)?.name));
  const wanted = style === 'auto' ? autoStyle(text) : style;
  // En mixto, el segundo ejercicio toma el estilo contrario al primero.
  const first = picked.find(v => v.section === section);
  const want = wanted !== 'mixto' ? wanted : first ? (first.style === 'iso' ? 'din' : 'iso') : null;
  const days = d => d ? Math.min(Math.abs(daysBetween(d, date)), 60) : 60;
  const best = ALL.filter(v => v.section === section && v.name !== current?.name && !shown.has(v.name) && !picked.some(p => p.family === v.family))
    .map(v => ({ v, score: (v.family === current?.family ? 150 : 0) + days(history.names.get(v.name)) + days(history.families.get(v.family)) / 2 - (taxed.has(v.family) ? 100 : 0) - (want && v.style !== want ? 200 : 0) + Math.random() * 8 }))
    .sort((a, b) => b.score - a.score)[0];
  return best ? [best.v.name, 1, best.v.reps] : null;
}
