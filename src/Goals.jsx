import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { LIFTS } from './lib/training/cards.js';
import { skillOf } from './lib/training/engine.js';
import { fmtDate } from './lib/training/dates.js';
import NameInput from './NameInput.jsx';

const EMPTY = { from: '', to: '', exercise: '', skill: '' };

// Metas del entrenador: qué ejercicio se busca lograr y entre qué fechas.
export default function Goals({ goals, names, date, onSave, notify }) {
  const [draft, setDraft] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const set = k => e => setDraft({ ...draft, [k]: e.target.value });

  const save = async next => {
    setSaving(true);
    try { return await onSave(next); }
    finally { setSaving(false); }
  };
  const add = async () => {
    const goal = { ...draft, exercise: draft.exercise.trim() };
    if (!goal.exercise || !goal.from || !goal.to) return notify('Indica el ejercicio y las dos fechas');
    if (goal.to < goal.from) return notify('La fecha final es anterior a la inicial');
    if (!goal.skill) return notify('Elige a qué gesto transfiere la meta');
    const clash = goals.find(g => goal.from <= g.to && goal.to >= g.from);
    if (clash) return notify('Esas fechas se cruzan con la meta ' + clash.exercise);
    if (await save([...goals, goal].sort((a, b) => a.from.localeCompare(b.from)))) setDraft(EMPTY);
  };

  return <section className="panel">
    <div className="panel-head"><h3>Metas del entrenador</h3></div>
    {goals.length ? <ul className="needs">{goals.map((g, i) => <li key={g.from}>
      <b>{g.exercise}{date >= g.from && date <= g.to && <span className="badge ok"> Activa</span>}</b>
      <span>{fmtDate(g.from)} a {fmtDate(g.to)} · {g.skill} <button className="mini-icon" title="Eliminar meta" disabled={saving} onClick={() => save(goals.filter((_, j) => j !== i))}><X size={14} /></button></span>
    </li>)}</ul> : <p className="subtle">Sin metas definidas.</p>}
    <div className="gen-fields">
      <label className="field"><span>Ejercicio meta</span><NameInput names={names} value={draft.exercise} onChange={v => setDraft(d => ({ ...d, exercise: v, skill: skillOf(v) }))} /></label>
      <label className="field"><span>Desde</span><input type="date" value={draft.from} onChange={set('from')} /></label>
      <label className="field"><span>Hasta</span><input type="date" value={draft.to} onChange={set('to')} /></label>
      <label className="field"><span>Transfiere a</span><select value={draft.skill} onChange={set('skill')}><option value="">Elegir</option>{LIFTS.map(o => <option key={o}>{o}</option>)}</select></label>
    </div>
    <button className="ghost-btn" disabled={saving} onClick={add}><Plus size={14} /> Agregar meta</button>
  </section>;
}
