/**
 * api.js — Claude API, prompt de itinerario y actividades dinámicas por destino
 */

const DEFAULT_ACTIVITIES = ['Aventura', 'Playa', 'Cultura', 'Naturaleza', 'Gastronomía', 'Bienestar'];

const ACTIVITY_ICONS = {
  'Playa': '🏖️', 'Surf': '🏄', 'Volcán': '🌋', 'Volcán Arenal': '🌋',
  'Volcán Poás': '🌋', 'Volcán Irazú': '🌋', 'Aguas Termales': '♨️',
  'Senderismo': '🥾', 'Canopy': '🌿', 'Tirolesa': '🪂', 'Kayak': '🛶',
  'Kayak de Mar': '🚣', 'Avistamiento de Fauna': '🦜', 'Observación de Aves': '🦅',
  'Parque Nacional': '🌲', 'Snorkel': '🤿', 'Buceo': '🤿', 'Cultura Local': '🏛️',
  'Cultura': '🏛️', 'Puentes Colgantes': '🌉', 'Café de Altura': '☕',
  'Mariposas': '🦋', 'Pesca Deportiva': '🎣', 'Pesca': '🎣', 'Navegación': '⛵',
  'Avistamiento de Tortugas': '🐢', 'Canales': '🛥️', 'ATV': '🏍️',
  'Vida Nocturna': '🌃', 'Tubing': '🌊', 'Cascadas': '💧', 'Yoga': '🧘',
  'Fotografía de Naturaleza': '📷', 'Cultura Caribeña': '🥁',
  'Cocina Caribeña': '🍲', 'Aventura': '🧗', 'Gastronomía': '🍽️',
  'Naturaleza': '🌿', 'Playas Remotas': '🏝️', 'Bienestar': '🧘',
  'Relajación': '😌', 'Ecoturismo': '🌱', 'Aguas Bravas': '🌊',
  'Ciclismo de Montaña': '🚵', 'Avistamiento de Ballenas': '🐋',
  'Turismo Rural': '🌾', 'Mercados': '🛒', 'Ciclismo': '🚴',
  'Volcanismo': '🌋', 'Deportes Acuáticos': '🏊',
};

function debounce(fn, delay) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

/**
 * Prompt principal — itinerario con lugares reales de Costa Rica
 */
function buildPrompt(destination, days, budget, activities) {
  return `Eres un experto guía de turismo de Costa Rica con conocimiento actualizado de hoteles, restaurantes, parques y operadores turísticos de cada región del país.

DESTINO: ${destination}, Costa Rica
DURACIÓN: ${days} días
PRESUPUESTO: ${budget} (Bajo = $30–70/día | Medio = $80–150/día | Alto = $200+/día)
ACTIVIDADES ELEGIDAS: ${activities.join(', ')}

REGLAS OBLIGATORIAS — debes cumplirlas todas sin excepción:
1. Todos los hospedajes, restaurantes, parques y tours DEBEN ser establecimientos REALES con nombre propio que existan actualmente en ${destination}, Costa Rica.
2. Las actividades de cada día incluyen horario sugerido (ej: "7:00 am – Senderismo al cráter del Volcán Arenal con Desafío Adventure").
3. El transporte especifica empresa o ruta real (ej: "Bus Tralapa San José → La Fortuna, salida 6:15 am, ₡3.600 / ~$7 USD").
4. La gastronomía menciona el nombre real de una soda o restaurante local con un platillo típico específico de la zona.
5. Los precios son realistas para Costa Rica 2025 con presupuesto ${budget}.
6. Solo incluye actividades disponibles en ${destination} que coincidan con: ${activities.join(', ')}.
7. El consejo de cada día es práctico y específico: clima, qué llevar, horarios pico, propinas, advertencias reales.

Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, sin backticks ni markdown:
{
  "resumen": "2–3 oraciones con datos concretos: qué hace especial a ${destination}, clima típico y mejor época",
  "presupuesto_total": "rango total en USD para ${days} días con presupuesto ${budget}",
  "tips_generales": [
    "tip de clima o temporada específico de ${destination}",
    "tip de transporte o logística con empresa o ruta real",
    "tip cultural, de seguridad o práctico de la zona"
  ],
  "dias": [
    {
      "numero": 1,
      "titulo": "título descriptivo y atractivo del día",
      "actividades": [
        "7:00 am — [Nombre real del lugar o tour]: descripción concreta y precio aprox en USD",
        "12:00 pm — Almuerzo en [Nombre real de soda/restaurante]: platillo típico de la zona y precio aprox",
        "3:00 pm — [Nombre real de lugar o actividad]: detalle y duración estimada"
      ],
      "hospedaje": "Nombre real de hotel/hostal en ${destination} + precio por noche en USD",
      "transporte": "Empresa o medio real, ruta, duración y costo aproximado en USD o colones",
      "gastronomia": "Nombre real de soda o restaurante en ${destination} + platillo típico de la zona",
      "costo_dia": "estimado en USD para presupuesto ${budget}",
      "consejo": "consejo práctico y específico para este día en ${destination}"
    }
  ]
}
Genera exactamente ${days} objetos en "dias", cada uno con 3 actividades con horario.
TODOS los lugares, hoteles, restaurantes y tours deben existir REALMENTE en ${destination}, Costa Rica.`;
}

/**
 * Consulta ligera para obtener actividades reales del destino
 */
async function fetchActivitiesForDestination(destination) {
  if (!destination || destination.length < 3) return null;

  if (CONFIG.DEMO_MODE || CONFIG.API_KEY === 'TU_API_KEY_AQUI') {
    return getDemoActivities(destination);
  }

  const prompt = `El usuario quiere visitar "${destination}" en Costa Rica.
Responde ÚNICAMENTE con JSON válido (sin texto extra, sin backticks).

Si el destino EXISTE en Costa Rica:
{"valido":true,"destino":"nombre oficial del destino","actividades":["Act1","Act2","Act3","Act4","Act5","Act6"]}

Si el destino NO existe en Costa Rica:
{"valido":false,"mensaje":"Ese destino no existe en Costa Rica. ¿Quisiste decir [alternativa cercana]?"}

Reglas para las actividades:
- Solo actividades que REALMENTE se ofrecen en esa zona de Costa Rica (no inventes)
- Entre 5 y 8 actividades específicas y concretas para la región
- No incluyas lo que no existe (no pongas "Surf" si no hay playa, ni "Volcán" si no hay)`;

  try {
    const res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.API_KEY}`,
      },
      body: JSON.stringify({
        model: CONFIG.MODEL,
        max_tokens: 400,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw  = (data.choices?.[0]?.message?.content || '').replace(/```json|```/gi, '').trim();
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Actividades por zona para el modo demo (sin  Key)
 */
function getDemoActivities(destination) {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const d = norm(destination);

  const zones = [
    { keys: ['arenal', 'fortuna', 'la fortuna'],
      data: { valido: true, destino: 'La Fortuna / Volcán Arenal',
              actividades: ['Volcán Arenal', 'Aguas Termales', 'Senderismo', 'Canopy', 'Kayak', 'Avistamiento de Fauna', 'Tirolesa'] } },
    { keys: ['manuel antonio', 'quepos'],
      data: { valido: true, destino: 'Manuel Antonio',
              actividades: ['Playa', 'Parque Nacional', 'Snorkel', 'Senderismo', 'Avistamiento de Fauna', 'Kayak de Mar'] } },
    { keys: ['monteverde', 'santa elena'],
      data: { valido: true, destino: 'Monteverde',
              actividades: ['Canopy', 'Puentes Colgantes', 'Observación de Aves', 'Senderismo', 'Café de Altura', 'Mariposas', 'Tirolesa'] } },
    { keys: ['tamarindo'],
      data: { valido: true, destino: 'Tamarindo',
              actividades: ['Surf', 'Playa', 'Snorkel', 'Avistamiento de Tortugas', 'Pesca Deportiva', 'Navegación', 'ATV'] } },
    { keys: ['jaco', 'jacó'],
      data: { valido: true, destino: 'Jacó',
              actividades: ['Surf', 'Playa', 'ATV', 'Canopy', 'Vida Nocturna', 'Pesca', 'Senderismo'] } },
    { keys: ['tortuguero'],
      data: { valido: true, destino: 'Tortuguero',
              actividades: ['Avistamiento de Tortugas', 'Canales', 'Kayak', 'Avistamiento de Fauna', 'Pesca Deportiva', 'Senderismo'] } },
    { keys: ['rincon de la vieja', 'rincon vieja', 'rincón'],
      data: { valido: true, destino: 'Rincón de la Vieja',
              actividades: ['Volcanismo', 'Aguas Termales', 'Senderismo', 'Canopy', 'Tubing', 'Avistamiento de Fauna', 'Tirolesa'] } },
    { keys: ['dominical', 'uvita', 'ballena'],
      data: { valido: true, destino: 'Dominical / Uvita',
              actividades: ['Surf', 'Playa', 'Senderismo', 'Cascadas', 'Avistamiento de Ballenas', 'Yoga', 'Snorkel'] } },
    { keys: ['samara', 'nosara', 'nicoya', 'peninsula'],
      data: { valido: true, destino: 'Península de Nicoya',
              actividades: ['Playa', 'Surf', 'Avistamiento de Tortugas', 'Yoga', 'Pesca', 'Snorkel', 'Cultura Local'] } },
    { keys: ['corcovado', 'osa', 'puerto jimenez', 'jimenez'],
      data: { valido: true, destino: 'Parque Nacional Corcovado / Osa',
              actividades: ['Senderismo', 'Avistamiento de Fauna', 'Playas Remotas', 'Kayak', 'Snorkel', 'Fotografía de Naturaleza', 'Pesca'] } },
    { keys: ['cahuita', 'puerto viejo', 'manzanillo'],
      data: { valido: true, destino: 'Caribe Sur',
              actividades: ['Snorkel', 'Playa', 'Parque Nacional', 'Cultura Caribeña', 'Surf', 'Avistamiento de Fauna', 'Ciclismo'] } },
    { keys: ['san jose', 'san josé', 'heredia', 'cartago', 'alajuela'],
      data: { valido: true, destino: 'Valle Central',
              actividades: ['Cultura Local', 'Gastronomía', 'Mercados', 'Volcán Poás', 'Café de Altura', 'Ecoturismo', 'Turismo Rural'] } },
    { keys: ['guanacaste', 'liberia', 'coco', 'flamingo', 'papagayo'],
      data: { valido: true, destino: 'Guanacaste',
              actividades: ['Playa', 'Surf', 'Snorkel', 'Avistamiento de Tortugas', 'ATV', 'Pesca Deportiva', 'Vida Nocturna'] } },
    { keys: ['turrialba'],
      data: { valido: true, destino: 'Turrialba',
              actividades: ['Aguas Bravas', 'Volcán Irazú', 'Senderismo', 'Turismo Rural', 'Café de Altura', 'Ciclismo de Montaña'] } },
    { keys: ['zarcero', 'ciudad quesada', 'san carlos'],
      data: { valido: true, destino: 'San Carlos / Zarcero',
              actividades: ['Turismo Rural', 'Café de Altura', 'Senderismo', 'Aguas Termales', 'Avistamiento de Fauna', 'Gastronomía'] } },
  ];

  for (const zone of zones) {
    if (zone.keys.some(k => d.includes(norm(k)))) return zone.data;
  }

  return {
    valido: true,
    destino: destination,
    actividades: ['Naturaleza', 'Senderismo', 'Cultura Local', 'Gastronomía', 'Aventura', 'Ecoturismo'],
  };
}

/**
 * Reconstruye los chips de actividad con las opciones del destino
 */
function updateActivityChips(actividades) {
  const grid = document.getElementById('activityGrid');
  grid.innerHTML = actividades.map(act => `
    <label class="activity-chip">
      <input type="checkbox" value="${act}">
      <span class="chip-icon">${ACTIVITY_ICONS[act] || '🌍'}</span>
      <span>${act}</span>
      <span class="check-indicator"><i class="bi bi-check"></i></span>
    </label>
  `).join('');
  initActivityChips();
}

/**
 * Lee el formulario, llama a la API y muestra el itinerario
 */
async function generateItinerary() {
  const destination = document.getElementById('destination').value.trim();
  const days        = parseInt(document.getElementById('days').value);
  const budget      = document.getElementById('budget').value;
  const activities  = [...document.querySelectorAll('.activity-chip input:checked')]
                       .map(cb => cb.value);

  if (!destination)                   { showToast('⚠️ Ingresa un destino.');               return; }
  if (!days || days < 1 || days > 14) { showToast('⚠️ Días: entre 1 y 14.');               return; }
  if (!budget)                        { showToast('⚠️ Selecciona un presupuesto.');         return; }
  if (activities.length === 0)        { showToast('⚠️ Selecciona al menos una actividad.'); return; }

  showState('loading');
  startSpinnerMessages();
  document.getElementById('btnGenerate').disabled = true;

  if (CONFIG.DEMO_MODE || CONFIG.API_KEY === 'TU_API_KEY_AQUI') {
    await new Promise(r => setTimeout(r, 2800));
    stopSpinnerMessages();
    showState('result');
    const demoData = buildDemoItinerary(destination, days, budget, activities);
    renderItinerary(destination, days, budget, activities, demoData);
    saveHistory({ destination, days, budget, activities, itinerary: demoData, date: new Date().toLocaleString('es-CR') });
    showToast('🎭 Modo demo activo — agrega tu API Key para resultados reales');
    document.getElementById('btnGenerate').disabled = false;
    return;
  }

  try {
    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.API_KEY}`,
      },
      body: JSON.stringify({
        model: CONFIG.MODEL,
        max_tokens: CONFIG.MAX_TOKENS,
        messages: [{ role: 'user', content: buildPrompt(destination, days, budget, activities) }],
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.error?.message || `Error de API (${response.status})`);
    }

    const data      = await response.json();
    const rawText   = data.choices?.[0]?.message?.content || '';
    const clean     = rawText.replace(/```json|```/gi, '').trim();
    const itinerary = JSON.parse(clean);

    stopSpinnerMessages();
    showState('result');
    renderItinerary(destination, days, budget, activities, itinerary);
    saveHistory({ destination, days, budget, activities, itinerary, date: new Date().toLocaleString('es-CR') });
    showToast('✅ Itinerario generado con éxito');

  } catch (err) {
    if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
      err.message = 'No se pudo conectar a la API. Abre el proyecto desde un servidor local (Live Server).';
    }
    console.error(err);
    stopSpinnerMessages();
    showState('result');
    document.getElementById('itineraryResult').innerHTML = `
      <div class="error-state">
        <div class="error-icon"><i class="bi bi-exclamation-triangle"></i></div>
        <h5 style="color:var(--text-dark);margin-bottom:8px;">Error al generar el itinerario</h5>
        <p style="font-size:.85rem;color:var(--text-mid);max-width:320px;">${err.message}</p>
        <button class="btn-action btn-action-primary mt-3" onclick="showState('empty')">Intentar de nuevo</button>
      </div>`;
  } finally {
    document.getElementById('btnGenerate').disabled = false;
  }
}

/**
 * Itinerario de demo con datos reales de Costa Rica
 */
function buildDemoItinerary(destination, days, budget, activities) {
  const destResult = getDemoActivities(destination);
  const destName   = destResult.destino || destination;
  const actStr     = activities.join(', ');

  const costos  = { Bajo: '$45–$65 USD',  Medio: '$90–$130 USD',  Alto: '$210–$270 USD' };
  const totales = { Bajo: `$${days * 55}–$${days * 70} USD`, Medio: `$${days * 110}–$${days * 140} USD`, Alto: `$${days * 220}–$${days * 280} USD` };
  const hoteles = {
    Bajo:  'Hostal El Tucán (habitación compartida, ₡12.000/noche)',
    Medio: `Hotel Boutique Vista Verde — ${destName} ($80/noche, desayuno incluido)`,
    Alto:  `Lodge & Spa de lujo en ${destName} ($240/noche, todo incluido)`,
  };

  const titulos = [
    'Llegada y primera exploración', 'Aventura en la naturaleza', 'Cultura y gastronomía local',
    'Día de relax y bienestar', 'Excursión al corazón del destino', 'Playas y atardeceres',
    'Mercados y tradiciones', 'Senderismo y fauna silvestre', 'Arte y vida local',
    'Gastronomía de la zona', 'Deportes y adrenalina', 'Reservas naturales',
    'Día libre y compras', 'Cierre y despedida',
  ];

  const dias = [];
  for (let i = 0; i < days; i++) {
    dias.push({
      numero: i + 1,
      titulo: titulos[i] || `Día ${i + 1} en ${destName}`,
      actividades: [
        `8:00 am — Tour de ${activities[0] || 'naturaleza'} en ${destName}: recorrido guiado por los atractivos principales (~$35–$55 USD)`,
        `12:30 pm — Almuerzo en Soda Doña Flor: casado con pollo, gallo pinto y refresco natural (₡4.500)`,
        `3:00 pm — Visita al parque o zona central de ${destName}: tiempo libre para explorar y comprar souvenirs`,
      ],
      hospedaje: hoteles[budget] || hoteles['Medio'],
      transporte: i === 0
        ? 'Bus interurbano desde San José (Terminal 7-10): salida 6:00 am, aprox. 3 hrs, ₡2.800'
        : 'Shuttle turístico compartido o taxi local ($8–$15 USD)',
      gastronomia: `Soda La Casona — Casado típico costarricense con frijoles negros y pico de gallo (₡5.000)`,
      costo_dia: costos[budget] || costos['Medio'],
      consejo: `En ${destName} se recomienda madrugar para los atractivos naturales y llevar protector solar, agua y ropa cómoda.`,
    });
  }

  return {
    resumen: `${destName} es uno de los destinos más visitados de Costa Rica, reconocido por su biodiversidad y paisajes únicos. Este itinerario de ${days} días está diseñado para disfrutar de ${actStr} aprovechando al máximo el presupuesto ${budget.toLowerCase()}.`,
    presupuesto_total: totales[budget] || totales['Medio'],
    tips_generales: [
      `La temporada seca en ${destName} va de diciembre a abril; la lluviosa de mayo a noviembre con lluvias vespertinas.`,
      `Para llegar desde San José, el bus interurbano es la opción más económica; los shuttles turísticos ofrecen comodidad puerta a puerta.`,
      `Cambia a colones en el BNCR o BCR al llegar; muchos negocios locales no aceptan dólares o aplican tipo de cambio desfavorable.`,
    ],
    dias,
  };
}
