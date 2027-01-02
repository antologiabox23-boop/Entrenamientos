// Portado del Box Trainer (index.html, commit 0cb350a).
import { LIB } from './library.js';
import { PROG_ALIAS } from './progressions.js';

const DIAC = /[\u0300-\u036f]/g;
export function norm(s){ return String(s??'').toLowerCase().normalize('NFD').replace(DIAC,'').replace(/[^a-z0-9]+/g,' ').trim(); }
function sing(t){
  if(t.length<=3) return t;
  if(t.endsWith('ss')) return t;
  if(t.endsWith('sses')) return t.slice(0,-2);
  if(t.endsWith('es') && t.length>4){
    const prev=t[t.length-3];
    return /[aeiougs]/.test(prev) ? t.slice(0,-1) : t.slice(0,-2);
  }
  if(t.endsWith('s')) return t.slice(0,-1);
  return t;
}
const singTokens = s => s.split(' ').filter(Boolean).map(sing).join(' ');

const LEAD = new Set(('ronda round serie set repeticion rep max maximo maxima minute minuto segundo amrap emom tabata for time tiempo wod rest descanso perform the of and then x each cada por lado alternado unbroken solo only incrementar aumentar subir progresivo progresiva min warm up calentamiento bloque block part parte entre between you go i numero total cap to a al y o sin hasta vuelta reps n').split(' '));
const TRAIL = new Set(('m metro km cal caloria min minuto seg segundo s hora rep repeticion ronda round set serie lado por cada side each alternado alternada peso kg lb porcentaje x mas menos aprox minimo maximo controlado controlada controladas ligero ligera lento lenta rapido rapida suave progresivo progresiva tecnico tecnica unbroken seguido continuo continuos continuas').split(' '));
const NOISE_RE = /\b(for time|for load|for rep|load and rep|unbroken|perform the set|you go i go|incrementar|aumentar el peso|between round|time cap|amrap|emom|tabata|wod|rest|descanso|cap \d+|rounds? for time|minute \d+.*rest|calentamiento general)\b/;

// Mismo ejercicio escrito de dos formas.
const synonyms = s => s.replace(/\barmy plank/g, 'military plank');

function cleanDesc(desc){
  let t = synonyms(norm(desc));
  if(!t) return '';
  if(NOISE_RE.test(t)) return '';
  t = t.replace(/\([^)]*\)/g,' ').replace(/\[[^\]]*\]/g,' ');
  let toks = t.split(' ').filter(Boolean).map(sing);
  while(toks.length){
    const x=toks[0];
    if(LEAD.has(x) || /^\d+$/.test(x) || /^\d+[a-z]+$/.test(x)) toks.shift(); else break;
  }
  while(toks.length){
    const x=toks[toks.length-1];
    if(TRAIL.has(x) || /^\d+$/.test(x) || /^\d+[a-z]+$/.test(x)) toks.pop(); else break;
  }
  return toks.join(' ');
}

const LIB_MAP = {};
const ALIASES = [];
LIB.forEach(e => {
  LIB_MAP[e.id] = e;
  const raw = [e.n, ...(e.a || '').split('|'), ...(PROG_ALIAS[e.id] || [])].filter(Boolean);
  [...new Set(raw.map(x => singTokens(norm(x))).filter(Boolean))].forEach(a => ALIASES.push({ a, id: e.id }));
});
ALIASES.sort((x, y) => y.a.length - x.a.length);
const titleCase = s => String(s || '').replace(/(^|\s)([a-záéíóúñü])/g, (_, p, c) => p + c.toUpperCase());

function findAliasExact(key){
  for(const x of ALIASES) if(x.a===key) return x.id;
  return null;
}
function findAlias(clean){
  if(!clean) return null;
  const ex=findAliasExact(clean); if(ex) return ex;
  const padded=' '+clean+' ';
  for(const x of ALIASES){
    if(padded.includes(' '+x.a+' ')) return x.id;
  }
  return null;
}
// Decisiones del entrenador. Se guardan en los propios ejercicios de cada clase
// (merged = unificado con otro, own = separado como ejercicio aparte), sin tocar la base de datos.
let MERGED = new Map();
let OWN = new Set();

// apart: nombres que una ficha marca como ejercicio independiente.
export function setUserRules(workouts, apart = []) {
  MERGED = new Map();
  OWN = new Set(apart.map(cleanDesc).filter(Boolean));
  const items = workouts.flatMap(w => w.items || []);
  items.forEach(i => { if (i.own && cleanDesc(i.name)) OWN.add(cleanDesc(i.name)); });
  items.forEach(i => { const c = i.merged && baseOf(i.name); if (c) MERGED.set(c.key, i.merged); });
  // Un nombre editado en la biblioteca también reconoce ese ejercicio cuando se vuelve a escribir.
  items.forEach(i => {
    const c = i.label && baseOf(i.label);
    const value = i.merged || i.name;
    if (c && !MERGED.has(c.key) && baseOf(value)?.key !== c.key) MERGED.set(c.key, value);
  });
}

export function canonicalOf(desc){
  const c = baseOf(desc);
  if (!c) return null;
  const target = MERGED.get(c.key);
  return (target && baseOf(target)) || c;
}

export function baseOf(desc){
  const own = cleanDesc(desc);
  if (own && OWN.has(own)) return {key:'own:'+own,name:titleCase(own),cat:'Otro',pat:'otro',known:false};
  const f = singTokens(synonyms(norm(desc)));
  if(f){
    const ex=findAliasExact(f); if(ex){ const e=LIB_MAP[ex]; return {key:ex,name:e.n,cat:e.c,pat:e.p,known:true}; }
    if(LIB_MAP[f]){ const e=LIB_MAP[f]; return {key:e.id,name:e.n,cat:e.c,pat:e.p,known:true}; }
  }
  const c = cleanDesc(desc);
  if(!c) return null;
  const k=c;
  const lib=LIB_MAP[k];
  if(lib) return {key:lib.id,name:lib.n,cat:lib.c,pat:lib.p,known:true};
  const id=findAlias(k);
  if(id){ const e=LIB_MAP[id]; return {key:id,name:e.n,cat:e.c,pat:e.p,known:true}; }
  return {key:k,name:titleCase(k),cat:'Otro',pat:'otro',known:false};
}
