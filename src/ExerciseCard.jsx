import React, { useState } from 'react';
import { USES, DEMANDS, PATTERNS, REGIONS, MUSCLES, OBJECTIVES, LIFTS } from './lib/training/cards.js';

const asArray = value => Array.isArray(value) ? value : value ? [value] : [];

export default function ExerciseCard({ initial, catalogs, busy, canSave, error, onSave, onCancel }) {
  const [card, setCard] = useState(() => ({
    ...initial,
    region: asArray(initial.region),
    secondary: asArray(initial.secondary),
    transfer: asArray(initial.transfer),
  }));
  const options = {
    patterns: catalogs?.patterns?.length ? catalogs.patterns : PATTERNS,
    regions: catalogs?.regions?.length ? catalogs.regions : REGIONS,
    muscles: catalogs?.muscles?.length ? catalogs.muscles : MUSCLES,
    objectives: catalogs?.objectives?.length ? catalogs.objectives : OBJECTIVES,
    transfers: catalogs?.transfers?.length ? catalogs.transfers : LIFTS,
  };
  const set = key => ev => setCard({ ...card, [key]: ev.target.value });
  const flip = (key, value) => setCard({ ...card, [key]: card[key].includes(value) ? card[key].filter(x => x !== value) : [...card[key], value] });
  const select = (label, key, values) => <label className="field"><span>{label}</span><select value={card[key] || ''} onChange={set(key)}><option value="">Sin definir</option>{values.map(o => <option key={o}>{o}</option>)}</select></label>;
  const chips = (label, key, values) => <div className="chips-field"><span className="subtle">{label}</span><div className="chips">{values.map(o =>
    <button type="button" key={o} className={card[key].includes(o) ? 'chip on' : 'chip'} aria-pressed={card[key].includes(o)} onClick={() => flip(key, o)}>{o}</button>)}</div></div>;
  return <div className="card-options">
    {select('Uso sugerido', 'use', USES)}
    {select('Patrón principal', 'pattern', options.patterns)}
    <label className="field"><span>Acción articular (opcional)</span><input value={card.joint || ''} onChange={set('joint')} /></label>
    {chips('Regiones corporales', 'region', options.regions)}
    {select('Músculo principal', 'primary', options.muscles)}
    {chips('Músculos secundarios', 'secondary', options.muscles.filter(m => m !== card.primary))}
    {select('Objetivo principal', 'objective', options.objectives)}
    {select('Exigencia', 'demand', DEMANDS)}
    {chips('Transferencia alta a', 'transfer', options.transfers)}
    {card.family && <p className="subtle">Familia: {card.master || card.family}{card.variants?.length > 0 && <><br />Variantes: {card.variants.map(v => v.nombre || v.implemento).join(', ')}</>}{card.sequence?.length > 0 && <><br />Secuencia: {card.sequence.join(' → ')}</>}</p>}
    {card.note && <p className="subtle">Nota: {card.note}</p>}
    <button className="primary-btn" disabled={busy || !canSave || !card.use || !card.pattern || !card.primary || !card.objective} onClick={() => onSave(card)}>{busy ? 'Guardando…' : 'Guardar ficha'}</button>
    {!canSave && <span className="subtle">No se puede guardar: {error}. Revisa el acceso a los catálogos de Supabase.</span>}
    <button className="text-btn" onClick={onCancel}>Cancelar</button>
  </div>;
}