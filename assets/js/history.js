/**
 * history.js — Gestión del historial de itinerarios en localStorage
 */

/**
 * Guarda un nuevo itinerario en el historial (máximo CONFIG.HISTORY_MAX)
 * @param {Object} entry
 */
function saveHistory(entry) {
  try {
    let history = JSON.parse(localStorage.getItem(CONFIG.HISTORY_KEY)) || [];
    history.unshift(entry);
    if (history.length > CONFIG.HISTORY_MAX) {
      history = history.slice(0, CONFIG.HISTORY_MAX);
    }
    localStorage.setItem(CONFIG.HISTORY_KEY, JSON.stringify(history));
    renderHistory();
  } catch (e) {
    console.warn('localStorage no disponible', e);
  }
}

/**
 * Renderiza las tarjetas del historial en el panel lateral
 */
function renderHistory() {
  const container = document.getElementById('historyContainer');
  let history = [];

  try {
    history = JSON.parse(localStorage.getItem(CONFIG.HISTORY_KEY)) || [];
  } catch (e) {
    // ignore
  }

  if (history.length === 0) {
    container.innerHTML = '<p style="font-size:.82rem;color:var(--text-light);">Aún no hay itinerarios guardados.</p>';
    return;
  }

  container.innerHTML = history.map((item, i) => `
    <div class="history-item-card" onclick="loadFromHistory(${i})">
      <div class="history-dot"></div>
      <div class="history-item-text">
        <strong>${item.destination}</strong>
        <small>${item.days} días · ${item.budget} · ${item.date}</small>
      </div>
      <i class="bi bi-chevron-right" style="font-size:.75rem;color:var(--text-light);"></i>
    </div>
  `).join('');
}

/**
 * Carga un itinerario guardado del historial y lo muestra
 * @param {number} index
 */
function loadFromHistory(index) {
  try {
    const history = JSON.parse(localStorage.getItem(CONFIG.HISTORY_KEY)) || [];
    const item = history[index];
    if (!item || !item.itinerary) return;

    showState('result');
    renderItinerary(item.destination, item.days, item.budget, item.activities, item.itinerary);
    showToast('📂 Itinerario cargado del historial');
  } catch (e) {
    console.warn(e);
  }
}
