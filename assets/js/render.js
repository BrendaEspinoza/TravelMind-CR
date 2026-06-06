/**
 * render.js — Renderizado del itinerario en el DOM
 */

/**
 * Construye y muestra el HTML completo del itinerario
 * @param {string} destination
 * @param {number} days
 * @param {string} budget
 * @param {string[]} activities
 * @param {Object} data — respuesta JSON de la API
 */
function renderItinerary(destination, days, budget, activities, data) {
  const resultEl = document.getElementById('itineraryResult');

  const daysHTML = data.dias.map((day, i) => `
    <div class="day-card ${i === 0 ? 'expanded' : ''}" onclick="toggleDay(this)">
      <div class="day-header">
        <div class="day-number">${day.numero}</div>
        <div class="day-header-text">
          <div class="day-title">${day.titulo}</div>
          <div class="day-cost"><i class="bi bi-currency-dollar"></i>${day.costo_dia}</div>
        </div>
        <i class="bi bi-chevron-down day-toggle-icon"></i>
      </div>
      <div class="day-body">
        <div class="day-section">
          <div class="day-section-label">Actividades del día</div>
          <ul class="activities-list">
            ${day.actividades.map(a => `<li>${a}</li>`).join('')}
          </ul>
        </div>
        <div class="day-section">
          <div class="day-pills">
            <span class="day-pill pill-transport"><i class="bi bi-bus-front me-1"></i>${day.transporte}</span>
            <span class="day-pill pill-stay"><i class="bi bi-house me-1"></i>${day.hospedaje}</span>
            <span class="day-pill pill-food"><i class="bi bi-egg-fried me-1"></i>${day.gastronomia}</span>
          </div>
        </div>
        <div class="day-section">
          <div class="consejo-box">💡 ${day.consejo}</div>
        </div>
      </div>
    </div>
  `).join('');

  resultEl.innerHTML = `
    <div class="itinerary-header">
      <div class="itinerary-destination">📍 ${destination}</div>
      <div class="itinerary-meta">
        <span class="itinerary-meta-item"><i class="bi bi-calendar3"></i>${days} días</span>
        <span class="itinerary-meta-item"><i class="bi bi-wallet2"></i>Presupuesto ${budget}</span>
        <span class="itinerary-meta-item"><i class="bi bi-lightning"></i>${activities.join(' · ')}</span>
      </div>
      <div class="itinerary-actions">
        <button class="btn-action btn-action-primary" onclick="copyItinerary(event)">
          <i class="bi bi-clipboard"></i> Copiar itinerario
        </button>
        <button class="btn-action btn-action-ghost" onclick="downloadItinerary()">
          <i class="bi bi-download"></i> Descargar .pdf
        </button>
        <button class="btn-action btn-action-ghost" onclick="newSearch()">
          <i class="bi bi-arrow-left"></i> Nueva búsqueda
        </button>
      </div>
    </div>

    <div class="summary-bar">
      <div class="summary-stat">
        <div class="summary-stat-value">${days}</div>
        <div class="summary-stat-label">Días de viaje</div>
      </div>
      <div class="summary-stat">
        <div class="summary-stat-value">${data.presupuesto_total}</div>
        <div class="summary-stat-label">Presupuesto estimado</div>
      </div>
      <div class="summary-stat">
        <div class="summary-stat-value">${data.dias.length}</div>
        <div class="summary-stat-label">Días planificados</div>
      </div>
      <div class="summary-stat">
        <div class="summary-stat-value">${activities.length}</div>
        <div class="summary-stat-label">Tipos de actividades</div>
      </div>
    </div>

    ${data.tips_generales && data.tips_generales.length > 0 ? `
    <div class="tips-section">
      <div class="tips-title"><i class="bi bi-lightbulb"></i>Tips generales del destino</div>
      <div class="tips-list">
        ${data.tips_generales.map(t => `<div class="tip-item">${t}</div>`).join('')}
      </div>
      <div class="resumen-box">
        <i class="bi bi-info-circle me-1"></i>${data.resumen}
      </div>
    </div>
    ` : ''}

    <div class="days-container">
      ${daysHTML}
    </div>
  `;

  // Scroll automático hacia el resultado del itinerario
  setTimeout(() => {
    const resultsCard = document.getElementById('resultsCard');
    if (resultsCard) {
      resultsCard.scrollTop = 0;
    }
  }, 300);

  window.__currentItinerary = { destination, days, budget, activities, data };
}

/**
 * Alterna la expansión/colapso de una tarjeta de día
 * @param {HTMLElement} card
 */
function toggleDay(card) {
  if (event.target.closest('.day-body')) return;
  card.classList.toggle('expanded');
}
