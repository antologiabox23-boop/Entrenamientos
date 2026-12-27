import React, { useMemo, useState } from 'react';
import { byGroup } from './lib/training/groups.js';
import { patternBalance, staleExercises, weeklyVolume, doneWorkouts } from './lib/training/tracking.js';
import { PATL } from './lib/training/library.js';
import { PROG, PROG_CAT } from './lib/training/progressions.js';
import { LIB } from './lib/training/library.js';
import { daysBetween, todayISO, fmtDate } from './lib/training/dates.js';

const STEPS = ['Regresión', 'Base', 'Progresión 1', 'Progresión 2', 'Meta'];
const NAME = Object.fromEntries(LIB.map(e => [e.id, e.n]));

const Bar = ({ label, value, max, extra }) => <div className="rank"><div><span>{label}{extra && <small> · {extra}</small>}</span><b>{value}</b></div><div className="bar"><i style={{ width: (value / Math.max(max, 1) * 100) + '%' }} /></div></div>;

export default function Tracking({ workouts, index, library, levels, onLevel }) {
  const groupOfKey = useMemo(() => Object.fromEntries(library.map(e => [e.key, e])), [library]);
  const grouped = items => byGroup(items.map(o => ({ ...o, name: groupOfKey[o.key]?.name || o.name, group: groupOfKey[o.key]?.group || 'Fortalecimiento' })));
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const balance = useMemo(() => patternBalance(workouts), [workouts]);
  const weeks = useMemo(() => weeklyVolume(workouts), [workouts]);
  const stale = useMemo(() => staleExercises(index).slice(0, 12), [index]);
  const all = useMemo(() => [...index.values()].sort((a, b) => b.sessions - a.sessions || a.name.localeCompare(b.name)), [index]);
  const list = all.filter(o => (o.name + ' ' + [...o.variants.keys()].join(' ')).toLowerCase().includes(q.toLowerCase()));
  const avg = weeks.slice(-4).reduce((a, w) => a + w.count, 0) / 4;

  return <>
    <div className="page-actions"><div><span className="eyebrow">ANÁLISIS POR MOVIMIENTO PRINCIPAL</span><h2>Seguimiento</h2></div><span className="subtle">{doneWorkouts(workouts).length} clases realizadas</span></div>

    <div className="content-grid">
      <section className="panel"><div className="panel-head"><h3>Balance de patrones · 14 días</h3></div>
        {Object.entries(balance).map(([p, n]) => <Bar key={p} label={PATL[p]} value={n} max={Math.max(...Object.values(balance))} />)}</section>
      <section className="panel"><div className="panel-head"><h3>Clases por semana</h3></div>
        {weeks.map(w => <Bar key={w.start} label={'Semana del ' + fmtDate(w.start)} value={w.count} max={Math.max(...weeks.map(x => x.count))} />)}
        <p className="subtle">Media de las últimas 4 semanas (incluye la actual): {avg.toFixed(1)} clases.</p></section>
    </div>

    <section className="panel"><div className="panel-head"><h3>Sin usar hace 14 días o más</h3></div>
      {stale.length ? grouped(stale).map(g => <div key={g.group}><div className="pick-title">{g.group}</div><div className="chips">{g.list.map(o => <span className="badge fresh" key={o.key}>{o.name} · {daysBetween(o.last, todayISO())} d</span>)}</div></div>)
        : <p className="subtle">Nada pendiente por ahora.</p>}</section>

    <section className="panel"><div className="panel-head"><h3>Uso por ejercicio</h3><input className="inline-input" placeholder="Buscar…" value={q} onChange={e => setQ(e.target.value)} /></div>
      {grouped(list).map(g => <div key={g.group}><div className="pick-title">{g.group}</div>{g.list.map(o => <div key={o.key}>
        <button className="row-btn" aria-expanded={open === o.key} onClick={() => setOpen(open === o.key ? null : o.key)}>
          <span>{o.name}<small>{PATL[o.pat] || 'Otro'} · último {fmtDate(o.last)}</small></span><b>{o.sessions}</b></button>
        {open === o.key && <div className="detail">
          <p className="subtle">Escrito como: {[...o.variants.keys()].join(' · ')}</p>
          {o.history.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).map((h, i) => <p key={i} className="wod-line">{fmtDate(h.date)} · {h.title} — {h.name} {[h.sets, h.reps].filter(Boolean).join(' × ')}</p>)}
        </div>}
      </div>)}</div>)}
      {!list.length && <p className="subtle">Sin resultados.</p>}
    </section>

    <section className="panel"><div className="panel-head"><h3>Progresiones</h3></div>
      <p className="subtle">Toca un paso para fijar el nivel actual; tócalo otra vez para quitarlo.</p>
      {Object.entries(PROG_CAT).map(([cat, label]) => <details key={cat} className="prog-group"><summary>{label}</summary>
        {Object.entries(PROG).filter(([, p]) => p.cat === cat).map(([id, p]) => <div className="prog" key={id}>
          <b>{NAME[id] || id}</b>
          <div className="ladder">{p.steps.map((s, i) => <button key={s} title={STEPS[i]} aria-pressed={levels[id] === i} className={'step ' + (levels[id] === i ? 'on' : '')} onClick={() => onLevel(id, levels[id] === i ? null : i)}>{s}</button>)}</div>
          <p className="subtle">Criterio: {p.criterion}. Si falla: {p.fallback}.</p>
        </div>)}
      </details>)}
    </section>
  </>;
}
