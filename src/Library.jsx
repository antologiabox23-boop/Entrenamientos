import React, { useState } from 'react';
import { Search, Trash2, Pencil } from 'lucide-react';
import { GROUPS, byGroup, suggestions, pairId } from './lib/training/groups.js';
import { fmtDate } from './lib/training/dates.js';
import { proposeCard, savedCard } from './lib/training/cards.js';
import ExerciseCard from './ExerciseCard.jsx';
import sql from '../supabase/fichas.sql?raw';

const IGNORED = 'abtm_not_duplicates';
const readIgnored = () => { try { return JSON.parse(localStorage.getItem(IGNORED)) || []; } catch { return []; } };

export default function Library({ catalogs, library, cards, cardsError, onCard, onImport, onExport, onMerge, onSplit, onGroup, onRename, onHide, onRemove }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('Todos');
  const [openKey, setOpenKey] = useState(null);
  const [target, setTarget] = useState('');
  const [mode, setMode] = useState('edit');
  const [name, setName] = useState('');
  const [rewriteText, setRewriteText] = useState(false);
  const toggle = (e, next) => {
    const same = openKey === e.key && mode === next;
    setOpenKey(same ? null : e.key);
    setMode(next); setName(e.name); setRewriteText(false); setTarget('');
  };
  const [ignored, setIgnored] = useState(readIgnored);
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState('Todas');
  const cardsReady = !cardsError;

  const run = async action => { setBusy(true); try { await action(); } finally { setBusy(false); } };
  const ignore = (a, b) => {
    const next = [...ignored, pairId(a, b)];
    setIgnored(next);
    try { localStorage.setItem(IGNORED, JSON.stringify(next)); } catch {}
  };
  const pairs = suggestions(library, ignored);
  const q = query.toLowerCase();
  const pending = library.filter(e => !savedCard(e, cards)).length;
  const shown = library.filter(e => (review === 'Todas' || (review === 'Revisadas') === !!savedCard(e, cards)) && (group === 'Todos' || e.group === group) && (e.name + ' ' + [...e.variants.keys()].join(' ')).toLowerCase().includes(q));

  return <>
    <div className="toolbar"><div className="search"><Search size={17} /><input placeholder="Buscar ejercicio..." value={query} onChange={e => setQuery(e.target.value)} /></div>
      <select value={group} onChange={e => setGroup(e.target.value)}><option>Todos</option>{GROUPS.map(g => <option key={g}>{g}</option>)}</select>
      <select aria-label="Filtrar fichas" value={review} onChange={e => setReview(e.target.value)}><option value="Todas">Todas las fichas</option><option>Por revisar</option><option>Revisadas</option></select>
      <label className="ghost-btn file-btn">Importar fichas<input type="file" accept=".json,application/json" hidden disabled={busy || !cardsReady} onChange={ev => { const file = ev.target.files[0]; ev.target.value = ''; if (file) run(() => onImport(file)); }} /></label>
      <button className="ghost-btn" onClick={onExport}>Exportar fichas</button></div>

    {!cardsReady && <section className="panel">
      <div className="panel-head"><h3>No se pueden guardar las fichas todavía</h3></div>
      <p className="subtle">Supabase respondió: {cardsError}</p>
      <p className="subtle">Pega esto en Supabase &gt; SQL Editor, ejecútalo y recarga la página. Mientras tanto puedes ver las propuestas, pero no guardarlas.</p>
      <pre className="sql">{sql}</pre>
      <button className="ghost-btn" onClick={() => navigator.clipboard?.writeText(sql)}>Copiar instrucción</button>
    </section>}
    {cardsReady && library.length > 0 && <p className="subtle">{library.length - pending} de {library.length} fichas revisadas.</p>}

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
      <div className="exercise-grid">{g.list.map(e => { const saved = savedCard(e, cards), card = saved || proposeCard(e); return <article className="exercise-card" key={e.key}>
        <div className="exercise-top"><span className="tag">{e.uses} usos</span>
          <span><button className="mini-icon" title="Editar" aria-label={'Editar ' + e.name} onClick={() => toggle(e, 'edit')}><Pencil size={15} /></button>
            <button className="mini-icon" title="Eliminar" aria-label={'Eliminar ' + e.name} onClick={() => toggle(e, 'delete')}><Trash2 size={15} /></button></span></div>
        <h4>{e.name}</h4>
        <p>{e.last ? 'Último: ' + fmtDate(e.last) : 'Sin uso todavía'}</p>
        <p className="card-summary"><b>{saved ? 'Ficha' : 'Propuesta'}:</b> {[card.use, card.pattern, card.primary].filter(Boolean).join(' · ')}{card.transfer.length > 0 && <><br />Transferencia alta: {card.transfer.join(', ')}</>}</p>
        <div className="card-actions">
          <button className="ghost-btn" aria-label={'Ficha de ' + e.name} onClick={() => toggle(e, 'card')}>{saved ? 'Ver o editar' : 'Revisar'}</button>
          {!saved && cardsReady && card.pattern && card.primary && <button className="ghost-btn" aria-label={'Aprobar ficha de ' + e.name} disabled={busy} onClick={() => run(() => onCard(e, card))}>Está bien</button>}
        </div>
        {openKey === e.key && mode === 'card' && <ExerciseCard catalogs={catalogs} initial={card} busy={busy} canSave={cardsReady} error={cardsError} onCancel={() => setOpenKey(null)} onSave={next => run(async () => { if (await onCard(e, next)) setOpenKey(null); })} />}
        {openKey === e.key && mode === 'delete' && <div className="card-options">
          {e.items > 0 ? <>
            <button className="ghost-btn" disabled={busy} onClick={() => run(async () => { await onHide(e); setOpenKey(null); })}>Quitar de la biblioteca</button>
            <span className="subtle">Las clases se conservan. Vuelve a aparecer si se usa de nuevo.</span>
            <button className="ghost-btn danger" disabled={busy} onClick={() => run(async () => { await onRemove(e); setOpenKey(null); })}>Borrar también de las clases</button>
          </> : <button className="ghost-btn danger" disabled={busy} onClick={() => run(async () => { await onRemove(e); setOpenKey(null); })}>Eliminar ejercicio</button>}
          <button className="text-btn" onClick={() => setOpenKey(null)}>Cancelar</button>
        </div>}
        {openKey === e.key && mode === 'edit' && <div className="card-options">
          <label className="field"><span>Nombre</span><input value={name} onChange={ev => setName(ev.target.value)} /></label>
          {e.items > 0 && <label className="check"><input type="checkbox" checked={rewriteText} onChange={ev => setRewriteText(ev.target.checked)} /> Cambiar también el texto en las clases</label>}
          <button className="primary-btn" disabled={busy || !name.trim() || (name.trim() === e.name && !rewriteText)} onClick={() => run(async () => { if (await onRename(e, name.trim(), rewriteText)) setOpenKey(null); })}>Guardar nombre</button>
          <label className="field"><span>Grupo</span><select disabled={busy} value={e.group} onChange={ev => run(() => onGroup(e, ev.target.value))}>{GROUPS.map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="field"><span>Es el mismo ejercicio que…</span><select value={target} onChange={ev => setTarget(ev.target.value)}><option value="">Elegir</option>
            {byGroup(library.filter(x => x.key !== e.key)).map(x => <optgroup label={x.group} key={x.group}>{x.list.map(y => <option key={y.key} value={y.key}>{y.name}</option>)}</optgroup>)}</select></label>
          <button className="primary-btn" disabled={!target || busy} onClick={() => run(async () => { await onMerge(e, library.find(x => x.key === target)); setOpenKey(null); })}>Unificar</button>
          {e.variants.size > 0 && <div><span className="subtle">Escrito como:</span>
            {[...e.variants.keys()].map(v => <div className="variant" key={v}><span>{v}</span>{e.variants.size > 1 && <button className="text-btn" disabled={busy} onClick={() => run(() => onSplit(e, v))}>Separar</button>}</div>)}</div>}
        </div>}
      </article>; })}</div>
    </section>)}
    {!shown.length && <div className="panel"><div className="empty">No hay ejercicios con esos filtros.</div></div>}
  </>;
}
