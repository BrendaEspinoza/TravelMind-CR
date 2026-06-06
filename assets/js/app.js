/**
 * app.js — Punto de entrada: inicialización y utilidades de acción
 */

/**
 * Genera el texto plano del itinerario actual
 * @returns {string}
 */
function buildItineraryText() {
  const { destination, days, budget, activities, data } = window.__currentItinerary;

  let text = `TRAVELMIND CR — ITINERARIO DE VIAJE\n`;
  text += `${'='.repeat(50)}\n`;
  text += `Destino: ${destination}\n`;
  text += `Duración: ${days} días | Presupuesto: ${budget}\n`;
  text += `Actividades: ${activities.join(', ')}\n`;
  text += `Presupuesto estimado: ${data.presupuesto_total}\n\n`;
  text += `DESCRIPCIÓN:\n${data.resumen}\n\n`;

  if (data.tips_generales) {
    text += `TIPS GENERALES:\n${data.tips_generales.map(t => `• ${t}`).join('\n')}\n\n`;
  }

  data.dias.forEach(d => {
    text += `${'─'.repeat(40)}\n`;
    text += `DÍA ${d.numero}: ${d.titulo}\n`;
    text += `Costo estimado: ${d.costo_dia}\n`;
    text += `Actividades:\n${d.actividades.map(a => `  → ${a}`).join('\n')}\n`;
    text += `Transporte: ${d.transporte}\n`;
    text += `Hospedaje: ${d.hospedaje}\n`;
    text += `Gastronomía: ${d.gastronomia}\n`;
    text += `Consejo: ${d.consejo}\n\n`;
  });

  text += `\nGenerado por TravelMind CR | UNA Campus Nicoya 2026\n`;
  return text;
}

/**
 * Copia el itinerario actual al portapapeles
 * @param {MouseEvent} e
 */
function copyItinerary(e) {
  e.stopPropagation();
  if (!window.__currentItinerary) return;

  navigator.clipboard.writeText(buildItineraryText())
    .then(() => showToast('📋 Itinerario copiado al portapapeles'))
    .catch(() => showToast('❌ No se pudo copiar'));
}

/**
 * Descarga el itinerario actual como archivo .pdf
 */
function downloadItinerary() {
  if (!window.__currentItinerary) return;

  const { destination, days, budget, activities, data } = window.__currentItinerary;
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const pageW  = 210;
  const pageH  = 297;
  const margin = 18;
  const cW     = pageW - margin * 2;
  const lineH  = 5.2;
  let y        = 0;

  // Paleta
  const C = {
    elevated:  [197, 230, 210],   // #C5E6D2
    primary:   [46,  139, 98 ],   // #2E8B62
    dark:      [22,  61,  42 ],   // #163D2A
    accent:    [168, 184, 200],   // #A8B8C8
    black:     [10,  10,  10 ],
    white:     [255, 255, 255],
    textMid:   [80,  80,  80 ],
  };

  const fillPage = () => {
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, pageH, 'F');
  };

  const checkY = (needed = 12) => {
    if (y + needed > 282) {
      doc.addPage();
      fillPage();
      y = 18;
    }
  };

  // Fondo página 1
  fillPage();

  // Header bar oscuro
  doc.setFillColor(...C.dark);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setTextColor(...C.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TravelMind CR', margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...C.elevated);
  doc.text('Planificador Inteligente de Viajes  ·  UNA Campus Nicoya 2026', margin, 21);

  y = 38;

  // Destino
  doc.setTextColor(...C.black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  const destLines = doc.splitTextToSize(destination, cW);
  doc.text(destLines, margin, y);
  y += destLines.length * 7 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.textMid);
  const metaLine = doc.splitTextToSize(`${days} dias  |  Presupuesto: ${budget}  |  ${activities.join(', ')}`, cW);
  doc.text(metaLine, margin, y);
  y += metaLine.length * lineH + 2;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...C.primary);
  doc.text(`Presupuesto estimado: ${data.presupuesto_total}`, margin, y);
  y += 8;

  // Divider
  doc.setDrawColor(...C.elevated);
  doc.line(margin, y, pageW - margin, y);
  y += 7;

  // Descripción
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...C.black);
  doc.text('DESCRIPCION', margin, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.textMid);
  const descLines = doc.splitTextToSize(data.resumen, cW);
  checkY(descLines.length * lineH + 5);
  doc.text(descLines, margin, y);
  y += descLines.length * lineH + 6;

  // Tips
  if (data.tips_generales?.length) {
    checkY(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C.black);
    doc.text('TIPS GENERALES', margin, y);
    y += 5;
    data.tips_generales.forEach(tip => {
      const lines = doc.splitTextToSize(`- ${tip}`, cW - 4);
      checkY(lines.length * lineH + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...C.textMid);
      doc.text(lines, margin + 2, y);
      y += lines.length * lineH + 2;
    });
    y += 4;
  }

  // Días
  data.dias.forEach(d => {
    checkY(30);

    // Encabezado del día con color elevado
    // Encabezado día
    doc.setFillColor(...C.elevated);
    doc.rect(margin, y - 3, cW, 11, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C.primary);
    const dayLabel = `Dia ${d.numero}  —  `;
    doc.text(dayLabel, margin + 3, y + 4);
    const labelW = doc.getTextWidth(dayLabel);
    const maxTitleW = cW - labelW - 22;
    const titleShort = doc.splitTextToSize(d.titulo, maxTitleW)[0];
    doc.setTextColor(...C.dark);
    doc.text(titleShort, margin + 3 + labelW, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.accent);
    doc.text(d.costo_dia, pageW - margin - 3, y + 4, { align: 'right' });
    y += 13;

    // Actividades individualmente
    if (Array.isArray(d.actividades)) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...C.textMid);
      const actLines = doc.splitTextToSize(`Actividades: ${d.actividades.join(' · ')}`, cW - 6);
      checkY(actLines.length * lineH + 3);
      doc.text(actLines, margin + 3, y);
      y += actLines.length * lineH + 2;
    }

    const fields = [
      { label: 'Transporte',  value: d.transporte },
      { label: 'Hospedaje',   value: d.hospedaje },
      { label: 'Gastronomia', value: d.gastronomia },
      { label: 'Consejo',     value: d.consejo },
    ];

    fields.forEach(({ label, value }) => {
      if (!value) return;
      const lines = doc.splitTextToSize(`${label}: ${value}`, cW - 6);
      checkY(lines.length * lineH + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...C.textMid);
      doc.text(lines, margin + 3, y);
      y += lines.length * lineH + 2;
    });
    y += 5;
  });

  // Footer — siempre al fondo de la última página, nunca agrega hoja en blanco
  const lastPage = doc.internal.getNumberOfPages();
  doc.setPage(lastPage);
  const footerY = pageH - 14;
  doc.setFillColor(...C.dark);
  doc.rect(0, footerY - 2, pageW, 16, 'F');
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(...C.elevated);
  doc.text('Generado por TravelMind CR  |  EIF428O Fundamentos de Programacion Web  |  UNA Campus Nicoya 2026', pageW / 2, footerY + 7, { align: 'center' });

  doc.save(`TravelMindCR_${destination.replace(/\s+/g, '_')}.pdf`);
  showToast('⬇️ PDF descargado');
}

/**
 * Reinicia la vista al estado vacío
 */
function newSearch() {
  showState('empty');
  window.__currentItinerary = null;

  document.getElementById('destination').value = '';
  document.getElementById('days').value        = '';
  document.getElementById('budget').value      = '';

  updateActivityChips(DEFAULT_ACTIVITIES);
  const hint = document.getElementById('activityHint');
  if (hint) hint.textContent = 'ingresa un destino';

  document.getElementById('destination').focus();
}

/* ============================================================
   INICIALIZACIÓN
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initActivityChips();
  renderHistory();
  showState('empty');

  const destInput    = document.getElementById('destination');
  const activityHint = document.getElementById('activityHint');

  destInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') generateItinerary();
  });

  const loadActivities = debounce(async (val) => {
    if (!val || val.length < 3) {
      if (activityHint) activityHint.textContent = 'ingresa un destino';
      return;
    }
    if (activityHint) activityHint.textContent = 'cargando...';
    try {
      const result = await fetchActivitiesForDestination(val);
      if (!result) { if (activityHint) activityHint.textContent = ''; return; }
      if (!result.valido) {
        if (activityHint) activityHint.textContent = '⚠ no encontrado en CR';
        showToast('⚠️ ' + (result.mensaje || 'Destino no encontrado en Costa Rica'));
        return;
      }
      updateActivityChips(result.actividades);
      if (activityHint) activityHint.textContent = result.destino;
    } catch {
      if (activityHint) activityHint.textContent = '';
    }
  }, 800);

  destInput.addEventListener('input', e => loadActivities(e.target.value.trim()));
});
