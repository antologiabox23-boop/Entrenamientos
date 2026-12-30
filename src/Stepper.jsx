import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// Rondas o series: se puede escribir el valor o subirlo y bajarlo con flechas.
export default function Stepper({ value, onChange, label }) {
  const [typing, setTyping] = useState(null);
  const step = d => {
    const n = parseInt(value, 10);
    setTyping(null);
    onChange(String(Number.isNaN(n) ? 1 : Math.max(1, n + d)));
  };
  return <span className="stepper">
    <input aria-label={label} placeholder={label} inputMode="numeric" value={typing ?? value ?? ''}
      onChange={e => { setTyping(e.target.value); if (e.target.value.trim()) onChange(e.target.value); }}
      onBlur={() => setTyping(null)}
      onKeyDown={e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); step(e.key === 'ArrowUp' ? 1 : -1); } }} />
    <span className="stepper-arrows">
      <button type="button" aria-label={'Aumentar ' + label.toLowerCase()} onClick={() => step(1)}><ChevronUp size={12} /></button>
      <button type="button" aria-label={'Disminuir ' + label.toLowerCase()} onClick={() => step(-1)}><ChevronDown size={12} /></button>
    </span>
  </span>;
}
