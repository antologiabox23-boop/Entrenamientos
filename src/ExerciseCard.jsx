import React, { useState } from 'react';
import { USES, PATTERNS, REGIONS, MUSCLES, OBJECTIVES, DEMANDS, LIFTS } from './lib/training/cards.js';

export default function ExerciseCard({ initial, busy, canSave, error, onSave, onCancel }) {
  const [card, setCard] = useState(initial);
  const set = key => ev => setCard({ ...card, [key]: ev.target.value });
  const flip = (key, value) => setCard({ ...card, [key]: card[key].includes(value) ? card[key].filter(x => x !== value) : [...card[key], value] });
  const select = (label, key, options) => <label className="field"><span>{label}</span><select value={card[key]} onChange={set(key)}><option value="">Sin definir</option>{options.map(o => <option key={o}>{o}</option>)}</select></label>;
  const chips = (label, key, options) => <div className="chips-field"><span className="subtle">{label}</span><div className="chips">{options.map(o =>
    <button type="button" key={o} className={card[key].includes(o) ? 'chip on' : 'chip'} aria-pressed={card[key].includes(o)} onClick={() => flip(key, o)}>{o}</button>)}</div></div>;
  return <div className="card-options">
    {select('Uso sugerido', 'use', USES)}
    {select('Patrón', 'pattern', PATTERNS)}
    <label className="field"><span>Acción articular (opcional)</span><input value={card.joint} onChange={set('joint')} /></label>
    {select('Región', 'region', REGIONS)}
    {select('Músculo principal', 'primary', MUSCLES)}
    {chips('Músculos secundarios', 'secondary', MUSCLES.filter(m => m !== card.primary))}
    {select('Objetivo', 'objective', OBJECTIVES)}
    {select('Exigencia', 'demand', DEMANDS)}
    {chips('Transferencia alta a', 'transfer', LIFTS)}
    {card.family && <p className="subtle">Familia: {card.master || card.family}{card.variants?.length > 0 && <><br />Variantes: {card.variants.map(v => v.nombre || v.implemento).join(', ')}</>}{card.sequence?.length > 0 && <><br />Secuencia: {card.sequence.join(' → ')}</>}</p>}
    {card.note && <p className="subtle">Nota: {card.note}</p>}
    <button className="primary-btn" disabled={busy || !canSave || !card.use} onClick={() => onSave(card)}>{busy ? 'Guardando…' : 'Guardar ficha'}</button>
    {!canSave && <span className="subtle">No se puede guardar: {error}. Revisa el aviso al inicio de la Biblioteca.</span>}
    <button className="text-btn" onClick={onCancel}>Cancelar</button>
  </div>;
}
