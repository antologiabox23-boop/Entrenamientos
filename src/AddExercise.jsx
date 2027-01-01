import React, { useState } from 'react';
import ExerciseCard from './ExerciseCard.jsx';
import NameInput from './NameInput.jsx';
import { savedNames } from './lib/training/suggest.js';
import { proposeCard } from './lib/training/cards.js';
import { buildLibrary } from './lib/training/groups.js';
import { canonicalOf, norm } from './lib/training/match.js';

export default function AddExercise({ catalogs, library, canSave, error, onAdd }) {
  const [name, setName] = useState('');
  const [apart, setApart] = useState(false);
  const [busy, setBusy] = useState(false);
  const clean = name.trim();
  const entry = clean ? buildLibrary([], [{ name: clean, category: '' }])[0] : null;
  const exact = entry && library.find(e => [e.name, ...e.variants.keys()].some(v => norm(v) === norm(clean)));
  const similar = entry && !exact && library.find(e => e.key === canonicalOf(clean)?.key);
  const reset = () => { setName(''); setApart(false); };
  const save = async card => {
    setBusy(true);
    try { if (await onAdd(clean, { ...card, ...(similar && { own: true }) })) reset(); }
    finally { setBusy(false); }
  };
  return <section className="panel add-panel">
    <div className="panel-head"><div><span className="eyebrow">AMPLIAR BIBLIOTECA</span><h3>Agregar ejercicio</h3></div></div>
    <label className="field"><span>Nombre</span><NameInput names={savedNames(library)} value={name} onChange={v => { setName(v); setApart(false); }} placeholder="Ej. Hip Airplane" /></label>
    {!entry && <p className="subtle">Escribe el nombre y la app propone la ficha completa.</p>}
    {exact && <p className="subtle">Ya está en la biblioteca como “{exact.name}”. Edita su ficha arriba.</p>}
    {similar && <label className="check"><input type="checkbox" checked={apart} onChange={e => setApart(e.target.checked)} /> Se parece a “{similar.name}”. Guardar como un ejercicio aparte.</label>}
    {entry && !exact && (!similar || apart) && <ExerciseCard catalogs={catalogs} key={norm(clean)} initial={proposeCard(entry)} busy={busy} canSave={canSave} error={error} onSave={save} onCancel={reset} />}
  </section>;
}
