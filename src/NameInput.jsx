import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { suggest, lineAt } from './lib/training/suggest.js';

// Campo de texto (o área, con multiline) que sugiere ejercicios guardados mientras se escribe.
export default function NameInput({ names, value, onChange, multiline, ...props }) {
  const [caret, setCaret] = useState(null);
  const [active, setActive] = useState(-1);
  const at = caret === null ? null : lineAt(value, multiline ? caret : value.length);
  const list = at ? suggest(names, at.query) : [];
  const choose = (name, el) => {
    const next = value.slice(0, at.from) + name + value.slice(at.to);
    // flushSync: el cursor queda al final del nombre antes de la siguiente tecla.
    flushSync(() => { onChange(next); setCaret(null); });
    const pos = at.from + name.length;
    el?.setSelectionRange(pos, pos);
  };
  const keys = e => {
    if (!list.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(e.key === 'ArrowDown' ? (active + 1) % list.length : (active <= 0 ? list.length : active) - 1);
    } else if ((e.key === 'Enter' && active >= 0) || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      choose(list[active] || list[0], e.target);
    } else if (e.key === 'Escape') setCaret(null);
  };
  const Tag = multiline ? 'textarea' : 'input';
  return <div className="suggest">
    <Tag {...props} value={value} autoComplete="off"
      onChange={e => { onChange(e.target.value); setCaret(e.target.selectionStart); setActive(-1); }}
      onClick={e => { if (caret !== null) setCaret(e.target.selectionStart); }}
      onKeyDown={keys} onBlur={() => setCaret(null)} />
    {!!list.length && <ul className="suggest-list" role="listbox">
      {list.map((name, i) => <li key={name} role="option" aria-selected={i === active}
        onMouseDown={e => e.preventDefault()}
        onClick={e => { e.preventDefault(); choose(name, e.currentTarget.closest('.suggest').firstChild); }}>{name}</li>)}
    </ul>}
  </div>;
}
