import React, { useState } from 'react';
import { Search, Trash2, Settings2 } from 'lucide-react';
import { GROUPS, byGroup, suggestions, pairId } from './lib/training/groups.js';
import { fmtDate } from './lib/training/dates.js';

const IGNORED = 'abtm_not_duplicates';
const readIgnored = () => { try { return JSON.parse(localStorage.getItem(IGNORED)) || []; } catch { return []; } };

export default function Library({ library, onMerge, onSplit, onGroup, onDelete }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('Todos');
  const [openKey, setOpenKey] = useState(null);
  const [target, setTarget] = useState('');
  const [ignored, setIgnored] = useState(readIgnored);
  const [busy, setBusy] = useState(false);

  const run = async action => { setBusy(true); try { await action(); } finally { setBusy(false); } };
  const ignore = (a, b) => {
    const next = [...ignored, pairId(a, b)];
    setIgnored(next);
    try { localStorage.setItem(IGNORED, JSON.stringify(next)); } catch {}
  };
  const pairs = suggestions(library, ignored);
  const q = query.toLowerCase();
  const shown = library.filter(e => (group === 'Todos' || e.group === group) && (e.name + ' ' + [...e.variants.keys()].join(' ')).toLowerCase().includes(q));

  return <>
    <div className="toolbar"><div className="search"><Search size={17} /><input placeholder="Buscar ejercicio..." value={query} onChange={e => setQuery(e.target.value)} /></div>
      <select value={group} onChange={e => setGroup(e.target.value)}><option>Todos</option>{GROUPS.map(g => <option key={g}>{g}</option>)}</select></div>

    {pairs.length > 0 && <section className="panel">
      <div className="panel-head"><h3>Posibles duplicados <small className="count">{pairs.length}</small></h3></div>
      {pairs.slice(0, 8).map(([a, b]) => <div className="pair" key={pairId(a, b)}>
        <span><b>{a.name}</b> ({a.uses}) y <b>{b.name}</b> ({b.uses})</span>
        <button className="ghost-btn" disabled={busy} onClick={() => run(() => onMerge(b, a))}>Unir como “{a.name}”</button>
        <button className="ghost-btn" disabled={busy} onClick={() => run(() => onMerge(a, b))}>Unir como “{b.name}”</button>
        <button className="text-btn" onClick={() => ignore(a, b)}>Son distintos</button>
      </div>)}
    </section>}

    {byGroup(shown).map(g => <section className="panel" key={g.group}>
      <div className="panel-head"><h3>{g.group === 'Principales' ? 'Principales (WOD y progresiones)' : g.group} <small className="count">{g.list.length}</small></h3></div>
      <div className="exercise-grid">{g.list.map(e => <article className="exercise-card" key={e.key}>
        <div className="exercise-top"><span className="tag">{e.uses} usos</span>
          <button className="mini-icon" title="Unificar, separar o cambiar de grupo" aria-expanded={openKey === e.key} onClick={() => { setOpenKey(openKey === e.key ? null : e.key); setTarget(''); }}><Settings2 size={15} /></button></div>
        <h4>{e.name}</h4>
        <p>{e.last ? 'Último: ' + fmtDate(e.last) : 'Sin uso todavía'}</p>
        {openKey === e.key && <div className="card-options">
          <label className="field"><span>Grupo</span><select disabled={busy} value={e.group} onChange={ev => run(() => onGroup(e, ev.target.value))}>{GROUPS.map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="field"><span>Es el mismo ejercicio que…</span><select value={target} onChange={ev => setTarget(ev.target.value)}><option value="">Elegir</option>
            {byGroup(library.filter(x => x.key !== e.key)).map(x => <optgroup label={x.group} key={x.group}>{x.list.map(y => <option key={y.key} value={y.key}>{y.name}</option>)}</optgroup>)}</select></label>
          <button className="primary-btn" disabled={!target || busy} onClick={() => run(async () => { await onMerge(e, library.find(x => x.key === target)); setOpenKey(null); })}>Unificar</button>
          {e.variants.size > 0 && <div><span className="subtle">Escrito como:</span>
            {[...e.variants.keys()].map(v => <div className="variant" key={v}><span>{v}</span>{e.variants.size > 1 && <button className="text-btn" disabled={busy} onClick={() => run(() => onSplit(e, v))}>Separar</button>}</div>)}</div>}
          {e.rows.length > 0 && e.variants.size === 0 && <button className="ghost-btn" disabled={busy} onClick={() => run(() => onDelete(e))}><Trash2 size={14} /> Eliminar</button>}
        </div>}
      </article>)}</div>
    </section>)}
    {!shown.length && <div className="panel"><div className="empty">No hay ejercicios con esos filtros.</div></div>}
  </>;
}
