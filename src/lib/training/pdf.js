// PDF de la clase: jsPDF + AutoTable cargados solo cuando se piden (igual que en el Box Trainer).
const LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'
];
const loadScript = src => new Promise((resolve, reject) => {
  if (document.querySelector(`script[src="${src}"]`)) return resolve();
  const s = document.createElement('script');
  s.src = src;
  s.onload = resolve;
  s.onerror = () => { s.remove(); reject(new Error('sin conexión')); };
  document.head.appendChild(s);
});

export async function downloadWorkoutPDF(w) {
  for (const src of LIBS) await loadScript(src);
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFontSize(14);
  doc.text(String(w.title).toUpperCase(), 15, 18);
  doc.setFontSize(11);
  doc.text(`${w.date.split('-').reverse().join('/')} · ${w.duration} min`, 15, 25);
  let y = 32;
  [...new Set(w.items.map(i => i.category))].forEach(category => {
    if (y > 260) { doc.addPage(); y = 18; }
    doc.text(category.toUpperCase(), 15, y);
    doc.autoTable({
      startY: y + 2, theme: 'grid', margin: { left: 15, right: 15 },
      body: w.items.filter(i => i.category === category).map(i => [i.name, i.sets || '', i.reps || '']),
      columnStyles: { 1: { cellWidth: 22, halign: 'center' }, 2: { cellWidth: 45 } }
    });
    y = doc.lastAutoTable.finalY + 8;
  });
  doc.save((w.title.replace(/[^\p{L}\p{N} -]+/gu, '').trim().replace(/\s+/g, '_') || 'entrenamiento') + '.pdf');
}
