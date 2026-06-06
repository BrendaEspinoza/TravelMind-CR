/**
 * ui.js — Gestión de estados de UI, spinner, toast y activity chips
 */

let spinnerInterval = null;

/**
 * Muestra uno de tres estados: 'empty' | 'loading' | 'result'
 */
function showState(state) {
  document.getElementById('emptyState').style.display        = state === 'empty'   ? '' : 'none';
  document.getElementById('spinnerState').classList.toggle('active', state === 'loading');
  document.getElementById('itineraryResult').style.display   = state === 'result'  ? '' : 'none';
}

/**
 * Muestra un toast de notificación por 3 segundos
 * @param {string} msg
 */
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/**
 * Inicia la rotación de mensajes del spinner
 */
function startSpinnerMessages() {
  let i = 0;
  const el = document.getElementById('spinnerMsg');
  el.textContent = SPINNER_MESSAGES[0];
  spinnerInterval = setInterval(() => {
    i = (i + 1) % SPINNER_MESSAGES.length;
    el.style.opacity = '0';
    setTimeout(() => {
      el.textContent = SPINNER_MESSAGES[i];
      el.style.opacity = '1';
    }, 200);
  }, 2400);
}

/**
 * Detiene la rotación de mensajes del spinner
 */
function stopSpinnerMessages() {
  clearInterval(spinnerInterval);
}

/**
 * Alterna la visibilidad del panel de búsquedas recientes
 */
function toggleHistory() {
  const panel = document.getElementById('historySection');
  const icon  = document.getElementById('historyToggleIcon');
  panel.classList.toggle('open');
  icon.classList.toggle('open');
}

/**
 * Inicializa el comportamiento de los activity chips
 */
function initActivityChips() {
  document.querySelectorAll('.activity-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      // preventDefault evita que el <label> active el checkbox por segunda vez
      e.preventDefault();
      const cb = chip.querySelector('input[type="checkbox"]');
      cb.checked = !cb.checked;
      chip.classList.toggle('checked', cb.checked);
    });
  });
}
