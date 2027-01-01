import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';
import { Plus, RefreshCw, X, Wand2, Save, CalendarDays, FileDown } from 'lucide-react';
import { generate, pick, setRounds, minutes, totalMinutes, GSEC } from './lib/training/generator.js';
import { lastUsed } from './lib/training/tracking.js';
import { coverage, goalRows } from './lib/training/engine.js';
import { canonicalOf } from './lib/training/match.js';
import { todayISO, fmtDate } from './lib/training/dates.js';
import { downloadWorkoutPDF } from './lib/training/pdf.js';
import NameInput from './NameInput.jsx';
import Goals from './Goals.jsx';
import Stepper from './Stepper.jsx';

const CATEGORY = { act: 'Activación general', mov: 'Movilidad', fort: 'Fortalecimiento', core: 'Core', esp: 'Activación específica', est: 'Estiramiento' };

export default function Generator({ workouts, library, index, exercises, names, onSave, notify }) {
  const [form, setForm] = useState({ wodText: '', title: '', date: todayISO(), total: 60, wodMin: '', specific: 'auto', style: 'auto', source: 'lib' });
  const [plan, setPlan] = useState(null);
  const [saving, setSaving] = useState(false);
  // Metas con fechas, guardadas en la cuenta: [{ exercise, skill, from, to }].
  const [goals, setGoals] = useState([]);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setGoals(data?.user?.user_metadata?.goals || [])); }, []);
  const date = form.date || todayISO();
  const active = goals.find(g => date >= g.from && date <= g.to);
  const saveGoals = async next => {
    const { error } = await supabase.auth.updateUser({ data: { goals: next } });
    if (error) { notify('No se pudo guardar la meta: ' + error.message); return false; }
    setGoals(next);
    return true;
  };
  // Si cambia la meta que aplica a la fecha, la sesión generada ya no vale.
  const activeKey = active ? active.from + active.skill : '';
  useEffect(() => { setPlan(null); }, [activeKey]);
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const run = () => {
    const p = generate({ ...form, goal: active?.skill, workouts, index, library: form.source === 'lib' ? library : [] });
    if (!p) return notify('Escribe al menos un movimiento del WOD');
    setPlan({ ...p, goalName: active?.exercise });
  };
  const update = (k, rows) => setPlan({ ...plan, [k]: rows });
  const edit = (k, i, field, value) => update(k, plan[k].map((x, j) => j === i ? { ...x, [field]: value } : x));
  const swap = (k, i) => {
    const current = plan[k][i];
    const seen = [...(current.seen || []), current.desc];
    const x = pick(plan, k, index, current, undefined, seen);
    if (!x) return notify('No quedan más ejercicios para esta sección');
    // Si el recorrido volvió a empezar, el historial se reinicia.
    const key = n => canonicalOf(n)?.key;
    const restarted = seen.some(n => key(n) === key(x.desc));
    update(k, plan[k].map((y, j) => j === i ? { ...x, seen: restarted ? [current.desc] : seen } : y));
  };
  const add = k => {
    const x = pick(plan, k, index);
    if (!x) return notify('No quedan más ejercicios sin repetir');
    update(k, [...plan[k], x]);
  };

  const toWorkout = planned => {
    const toItem = (desc, category, sets, reps) => {
      const c = canonicalOf(desc);
      const own = c && exercises.find(e => canonicalOf(e.name)?.key === c.key);
      return { exerciseId: own ? own.id : 'custom-' + (c ? c.key : crypto.randomUUID()), name: desc.trim(), category, sets, reps, ...(planned && { planned: true }) };
    };
    const section = k => (plan[k] || []).filter(x => x.desc.trim()).map(x => toItem(x.desc, CATEGORY[k], x.sets, x.reps));
    return {
      id: crypto.randomUUID(), date: form.date || todayISO(), duration: plan.total,
      title: form.title.trim() || 'Entrenamiento ' + fmtDate(form.date || todayISO()),
      notes: 'Generado según WOD' + (plan.goal ? '. Meta: ' + plan.goalName : '') + (plan.matched.length ? '. Énfasis: ' + plan.matched.map(p => p.n).join(', ') : ''),
      items: [...['act', 'mov', 'fort', 'core', 'esp'].flatMap(section), ...plan.wod.map(l => toItem(l, 'WOD', '', '')), ...section('est')]
    };
  };
  const save = async planned => {
    setSaving(true);
    try { if (await onSave(toWorkout(planned))) setPlan(null); }
    finally { setSaving(false); }
  };
  const pdf = () => downloadWorkoutPDF(toWorkout(true)).catch(e => notify('No se pudo generar el PDF: ' + e.message));

  const link = plan?.library?.length ? coverage(plan.wod, ['act', 'mov', 'fort', 'core', 'esp', 'est'].flatMap(k => plan[k] || []), library) : null;
  // Indicador en vivo: cambia al editar, quitar o sustituir ejercicios.
  const focus = plan?.goal ? goalRows(plan.goal, ['act', 'mov', 'fort', 'core', 'esp'].flatMap(k => plan[k] || []), library) : [];
  const total = plan ? Math.round(totalMinutes(plan)) : 0;
  const diff = plan ? total - plan.total : 0;

  return <>
    <div className="page-actions"><div><span className="eyebrow">CLASE COMPLETA A PARTIR DEL WOD</span><h2>Generador de sesiones</h2></div></div>
    <Goals goals={goals} names={names} date={date} onSave={saveGoals} notify={notify} />
    <section className="panel">
      <label className="field"><span>Movimientos del WOD (uno por línea)</span>
        <NameInput multiline names={names} rows={5} value={form.wodText} onChange={v => setForm(f => ({ ...f, wodText: v }))} placeholder={'For time\n1600 m Run\n10 Rope climbs'} /></label>
      <div className="gen-fields">
        <label className="field"><span>Título</span><input value={form.title} onChange={set('title')} /></label>
        <label className="field"><span>Fecha</span><input type="date" value={form.date} onChange={set('date')} /></label>
        <label className="field"><span>Clase (min)</span><input type="number" value={form.total} onChange={set('total')} /></label>
        <label className="field"><span>WOD estimado (min)</span><input type="number" value={form.wodMin} onChange={set('wodMin')} placeholder="auto" /></label>
        <label className="field"><span>Activación específica</span><select value={form.specific} onChange={set('specific')}><option value="auto">Automática</option><option value="si">Sí, incluir</option><option value="no">No incluir</option></select></label>
        <label className="field"><span>Core y fortalecimiento</span><select value={form.style} onChange={set('style')}><option value="auto">Según el WOD</option><option value="iso">Sostenido o controlado</option><option value="din">Dinámico</option><option value="mixto">Mixto</option></select></label>
        <label className="field"><span>Ejercicios</span><select value={form.source} onChange={set('source')}><option value="lib">Mi biblioteca ({library.length} con ficha)</option><option value="base">Lista base</option></select></label>
      </div>
      <button className="primary-btn" onClick={run}><Wand2 size={16} /> Generar sesión</button>
    </section>

    {plan && <>
      {plan.goal && <section className="panel">
        <div className="panel-head"><h3>Enfoque: {plan.goalName}</h3>
          <span className={'badge ' + (focus.length ? 'ok' : 'warn')}>{focus.length ? 'Cubierto' : 'Sin ejercicio de la meta'}</span></div>
        <p className="subtle">{focus.length ? focus.join(', ') : plan.library.length ? 'Agrega o cambia un ejercicio cuya ficha transfiera a esta meta.' : 'Usa "Mi biblioteca": la lista base no tiene fichas.'}</p>
      </section>}
      {link && <section className="panel">
        <div className="panel-head"><h3>Qué pide este WOD</h3></div>
        {link.moves.length ? <>
          <p className="subtle">{link.moves.join(' · ')}</p>
          <ul className="needs">{link.needs.map(n => <li key={n.id} className={n.by.length ? '' : 'open'}><b>{n.label}</b><span>{n.by.length ? n.by.join(', ') : 'Sin cubrir'}</span></li>)}</ul>
        </> : <p className="subtle">No reconocí movimientos en el WOD; la selección se hizo por variedad.</p>}
      </section>}
      <section className="panel">
        <div className="panel-head"><h3>Duración: {total} min de {plan.total}</h3>
          <span className={'badge ' + (Math.abs(diff) <= 3 ? 'ok' : 'warn')}>{Math.abs(diff) <= 3 ? 'Cuadra' : diff > 0 ? `Sobran ${diff} min` : `Faltan ${-diff} min`}</span></div>
        {GSEC.filter(([k]) => plan[k]).map(([k, title]) => <div className="gen-section" key={k}>
          <div className="gen-head"><b>{title}</b>
            <div className="rounds">Rondas <Stepper label="Rondas" value={plan.rounds[k]} onChange={v => { const n = parseInt(v, 10); if (n > 0) setPlan(setRounds(plan, k, n)); }} /></div>
            <span className="subtle">≈ {Math.round(minutes(plan, k))} min</span></div>
          {plan[k].map((x, i) => {
            const u = lastUsed(x.desc, index);
            return <div className="gen-row" key={i}>
              <NameInput names={names} aria-label="Ejercicio" value={x.desc} onChange={v => edit(k, i, 'desc', v)} />
              <span className={'badge ' + u.tone} title="Última vez usado">{u.label}</span>
              <input aria-label="Repeticiones o tiempo" value={x.reps} onChange={e => edit(k, i, 'reps', e.target.value)} placeholder="reps / tiempo" />
              <button className="mini-icon" title="Cambiar por otro" onClick={() => swap(k, i)}><RefreshCw size={14} /></button>
              <button className="mini-icon" title="Quitar" onClick={() => update(k, plan[k].filter((_, j) => j !== i))}><X size={14} /></button>
            </div>;
          })}
          <button className="text-btn" onClick={() => add(k)}><Plus size={13} /> Sugerir otro</button>
          <button className="text-btn" onClick={() => update(k, [...plan[k], { desc: '', sets: String(plan.rounds[k]), reps: '' }])}><Plus size={13} /> Manual</button>
        </div>)}
        <div className="gen-section"><div className="gen-head"><b>WOD ({plan.wodMin} min)</b></div>{plan.wod.map((l, i) => <p key={i} className="wod-line">{l}</p>)}</div>
        <div className="gen-actions">
          <button className="primary-btn" disabled={saving} onClick={() => save(false)}><Save size={16} /> Guardar como realizada</button>
          <button className="ghost-btn" disabled={saving} onClick={() => save(true)}><CalendarDays size={16} /> Guardar como planificada</button>
          <button className="ghost-btn" onClick={pdf}><FileDown size={16} /> PDF</button>
        </div>
      </section>
    </>}
  </>;
}
