import React, { useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2, FileDown, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { isPlanned } from './lib/training/tracking.js';
import { canonicalOf } from './lib/training/match.js';
import { fmtDate } from './lib/training/dates.js';
import NameInput from './NameInput.jsx';
import Stepper from './Stepper.jsx';

// Agrupa los ejercicios por sección, en el orden en que aparecen.
const sections = items => [...new Set(items.map(i => i.category))].map(category => ({ category, items: items.filter(i => i.category === category) }));

export default function Workouts({ workouts, categories, names, onUpdate, onMarkDone, onRemove, onPDF, notify }) {
  const [openId, setOpenId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const toggle = id => {
    if (draft && !confirm('¿Descartar los cambios sin guardar?')) return;
    setDraft(null);
    setOpenId(openId === id ? null : id);
  };
  const startEdit = w => setDraft({ ...w, items: sections(w.items).flatMap(s => s.items).map(i => ({ ...i, key: crypto.randomUUID() })) });
  const setItem = (key, field, value) => setDraft(d => ({ ...d, items: d.items.map(i => i.key === key ? { ...i, [field]: value } : i) }));
  const removeItem = key => setDraft(d => ({ ...d, items: d.items.filter(i => i.key !== key) }));
  const addItem = category => setDraft(d => ({ ...d, items: [...d.items, { key: crypto.randomUUID(), name: '', category, sets: '', reps: '', ...(isPlanned(d) && { planned: true }) }] }));

  const save = async () => {
    if (!draft.title.trim() || !draft.date) return notify('El nombre y la fecha son obligatorios');
    const planned = isPlanned(workouts.find(w => w.id === draft.id));
    const items = sections(draft.items).flatMap(s => s.items).filter(i => i.name.trim()).map(({ key, planned: _, ...i }) => {
      const name = i.name.trim();
      // Si cambió el ejercicio, se actualiza también su identificador.
      const before = workouts.find(w => w.id === draft.id).items.some(o => o.exerciseId === i.exerciseId && o.name === name);
      const { merged, own, group, label, hidden, ...plain } = i;
      return { ...(before ? i : plain), name, exerciseId: before ? i.exerciseId : 'custom-' + (canonicalOf(name)?.key || crypto.randomUUID()), ...(planned && { planned: true }) };
    });
    if (!items.length) return notify('Agrega al menos un ejercicio');
    setSaving(true);
    try { if (await onUpdate({ ...draft, title: draft.title.trim(), duration: Number(draft.duration) || 0, items })) setDraft(null); }
    finally { setSaving(false); }
  };

  return <div className="panel">
    {workouts.slice().sort((a, b) => b.date.localeCompare(a.date)).map(w => {
      const open = openId === w.id;
      const editing = open && draft?.id === w.id;
      return <div className="workout" key={w.id}>
        <button className="history-item workout-toggle" aria-expanded={open} onClick={() => toggle(w.id)}>
          <span className="history-date">{fmtDate(w.date)}</span>
          <span className="grow"><b>{w.title}</b><small>{w.items.length} ejercicios · {w.duration} min</small></span>
          {isPlanned(w) && <span className="badge planned">Planificada</span>}
          {open ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
        </button>

        {open && !editing && <div className="workout-detail">
          {w.notes && <p className="subtle">{w.notes}</p>}
          {sections(w.items).map(s => <div className="gen-section" key={s.category}>
            <div className="gen-head"><b>{s.category}</b></div>
            {s.items.map((i, n) => <div className="detail-row" key={n}><span>{i.name}</span><span>{i.sets ? i.sets + ' series' : ''}</span><span>{i.reps}</span></div>)}
          </div>)}
          <div className="gen-actions">
            <button className="primary-btn" onClick={() => startEdit(w)}><Pencil size={15} /> Editar</button>
            <button className="ghost-btn" onClick={() => onPDF(w)}><FileDown size={15} /> Descargar PDF</button>
            {isPlanned(w) && <button className="ghost-btn" onClick={() => onMarkDone(w)}><CheckCircle2 size={15} /> Marcar como realizada</button>}
            <button className="ghost-btn" onClick={() => onRemove(w)}><Trash2 size={15} /> Eliminar</button>
          </div>
        </div>}

        {editing && <div className="workout-detail">
          <div className="gen-fields">
            <label className="field"><span>Nombre</span><input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
            <label className="field"><span>Fecha</span><input type="date" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} /></label>
            <label className="field"><span>Duración (min)</span><input type="number" value={draft.duration} onChange={e => setDraft({ ...draft, duration: e.target.value })} /></label>
          </div>
          <label className="field"><span>Notas</span><textarea rows={2} value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} /></label>
          {[...new Set([...draft.items.map(i => i.category), ...categories])].map(category => <div className="gen-section" key={category}>
            <div className="gen-head"><b>{category}</b><button className="text-btn" onClick={() => addItem(category)}><Plus size={13} /> Agregar</button></div>
            {draft.items.filter(i => i.category === category).map(i => <div className="edit-row" key={i.key}>
              <NameInput names={names} aria-label="Ejercicio" placeholder="Ejercicio" value={i.name} onChange={v => setItem(i.key, 'name', v)} />
              <Stepper label="Rondas" value={i.sets} onChange={v => setItem(i.key, 'sets', v)} />
              <input aria-label="Repeticiones o tiempo" placeholder="Reps / tiempo" value={i.reps} onChange={e => setItem(i.key, 'reps', e.target.value)} />
              <button className="mini-icon" title="Quitar" onClick={() => removeItem(i.key)}><X size={14} /></button>
            </div>)}
          </div>)}
          <div className="gen-actions">
            <button className="primary-btn" disabled={saving} onClick={save}><Save size={15} /> Guardar cambios</button>
            <button className="ghost-btn" disabled={saving} onClick={() => setDraft(null)}>Cancelar</button>
          </div>
        </div>}
      </div>;
    })}
    {!workouts.length && <div className="empty">Registra tu primera clase para comenzar el historial.</div>}
  </div>;
}
