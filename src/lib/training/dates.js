// Fechas en hora local (toISOString() usa UTC: en Colombia después de las 7 p.m. daba "mañana").
const pad = n => String(n).padStart(2, '0');
export const isoOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parseISO = s => { const [y, m, d] = String(s || '').split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const todayISO = () => isoOf(new Date());
export const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return isoOf(d); };
export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);
export const mondayOf = iso => { const d = parseISO(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoOf(d); };
export const fmtDate = s => s ? parseISO(s).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
