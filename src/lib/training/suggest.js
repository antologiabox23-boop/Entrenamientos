import { norm } from './match.js';

// Cantidades al inicio de la línea: "15 ", "21-15-9 ", "5/5 ", "400 m ", "12 cal ".
const PREFIX = /^\s*(?:[-•*]\s*)?(?:\d+(?:[\s\-/x.,:]+\d+)*\s*(?:(?:m|mts|metros|cal|calorias|seg|segundos|sec|s|min)\b\.?\s*)?(?:de\s+)?)?/i;

// Ejercicio que se está escribiendo en la línea donde está el cursor, sin la cantidad inicial.
export function lineAt(text, caret) {
  const start = text.lastIndexOf('\n', caret - 1) + 1;
  const end = text.indexOf('\n', caret);
  const to = end < 0 ? text.length : end;
  const line = text.slice(start, to);
  const skip = line.match(PREFIX)[0].length;
  return { from: start + skip, to, query: line.slice(skip) };
}

// Todas las palabras escritas deben coincidir con el comienzo de alguna palabra del nombre.
export function suggest(names, query, max = 6) {
  const q = norm(query);
  if (q.length < 2) return [];
  const words = q.split(' ').filter(Boolean);
  const found = [];
  for (const name of names) {
    const n = norm(name);
    if (n === q) continue;
    const parts = n.split(' ');
    if (words.every(w => parts.some(p => p.startsWith(w)))) found.push([n.startsWith(q) ? 0 : 1, name]);
  }
  return found.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]);
}

// Nombres guardados, incluidas las formas en que se han escrito en las clases, sin la cantidad inicial.
export function savedNames(library) {
  const seen = new Map();
  [...library].sort((a, b) => b.uses - a.uses).forEach(e =>
    [e.name, ...e.variants.keys(), ...e.rows.map(r => r.name)].forEach(v => {
      const name = lineAt(v.trim(), 0).query.trim();
      if (name && !seen.has(norm(name))) seen.set(norm(name), name);
    }));
  return [...seen.values()];
}
