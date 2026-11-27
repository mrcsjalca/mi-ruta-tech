const domain = window.MiRutaDomain;
const missionData = domain.missions;
const state = { view: 'hoy', ...domain.readProgress(), offerAnalyzed: false };
const PROJECT_NAME = 'Proyecto Base';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function applyProjectName() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) node.nodeValue = node.nodeValue.replaceAll('Proyecto Sentinel', PROJECT_NAME).replaceAll('Sentinel', PROJECT_NAME);
  document.title = `Mi Ruta Tech · ${PROJECT_NAME}`;
}

function applyTheme(theme) {
  document.body.classList.toggle('dark-mode', theme === 'dark');
  const toggle = $('#theme-toggle');
  if (toggle) { toggle.textContent = theme === 'dark' ? '☼' : '◐'; toggle.title = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'; }
  localStorage.setItem('miruta-theme', theme);
}

function mountThemeToggle() {
  const topActions = $('.top-actions');
  if (!topActions || $('#theme-toggle')) return;
  const button = document.createElement('button');
  button.id = 'theme-toggle'; button.className = 'theme-toggle'; button.dataset.action = 'toggle-theme'; button.type = 'button';
  topActions.insertBefore(button, topActions.firstChild);
  applyTheme(localStorage.getItem('miruta-theme') || 'light');
}

function mountCoach() {
  const home = $('#view-hoy');
  if (!home || $('#coach-panel')) return;
  const panel = document.createElement('section');
  panel.id = 'coach-panel'; panel.className = 'panel coach-panel';
  panel.innerHTML = '<div class="panel-heading"><div><p class="eyebrow">COACH DE RUTA</p><h3>Sugerencias con motivo</h3></div><span class="coach-badge">REGLAS LOCALES</span></div><p class="coach-intro">Pequeñas recomendaciones basadas en tu tiempo, progreso y evidencias. Más adelante podrás activar una IA generativa con control de privacidad.</p><div class="recommendation-list" id="recommendation-list"></div>';
  home.appendChild(panel);
  renderRecommendations();
}

function readFocusWidget() {
  return {
    target: Number(localStorage.getItem('miruta-focus-target') || 45),
    done: Number(localStorage.getItem('miruta-focus-done') || 0)
  };
}

function renderFocusWidget() {
  const widget = $('#focus-widget');
  if (!widget) return;
  const focus = readFocusWidget();
  const activeTask = localStorage.getItem('miruta-focus-task') || '';
  const percent = Math.min(100, Math.round((focus.done / focus.target) * 100));
  const complete = focus.done >= focus.target;
  widget.querySelector('.focus-progress-fill').style.width = `${percent}%`;
  widget.querySelector('.focus-progress-label').textContent = `${focus.done}/${focus.target} min`;
  widget.querySelector('.focus-copy').textContent = activeTask
    ? 'En foco: ' + activeTask + (complete ? ' · bloque completado, puedes seguir cuando quieras.' : '')
    : complete
      ? 'Bloque completado. Repite otro cuando quieras seguir sumando constancia.'
      : 'Elige un bloque pequeño y conviértelo en una evidencia que puedas enseñar.';
  widget.querySelector('[data-action="focus-log"]').textContent = complete ? 'Empezar otro bloque' : 'Registrar 15 min';
  widget.querySelectorAll('[data-focus-min]').forEach((button) => button.classList.toggle('selected', Number(button.dataset.focusMin) === focus.target));
}

function mountFocusWidget() {
  const home = $('#view-hoy');
  if (!home || $('#focus-widget')) return;
  const widget = document.createElement('section');
  widget.id = 'focus-widget';
  widget.className = 'panel focus-widget';
  widget.innerHTML = '<div class="panel-heading"><div><p class="eyebrow">WIDGET DE HOY</p><h3>Un bloque que sí cabe</h3></div><span class="focus-spark">✦</span></div><p class="focus-copy">Elige un bloque pequeño y conviértelo en una evidencia que puedas enseñar.</p><div class="focus-progress"><div class="progress-line"><i class="focus-progress-fill"></i></div><strong class="focus-progress-label">0/45 min</strong></div><div class="focus-controls"><div class="focus-presets"><button type="button" data-focus-min="15">15 min</button><button type="button" data-focus-min="30">30 min</button><button type="button" data-focus-min="45">45 min</button></div><button type="button" class="primary-button small" data-action="focus-log">Registrar 15 min</button></div>';
  home.appendChild(widget);
  renderFocusWidget();
}

function mountDecisionBoard() {
  const home = $('#view-hoy');
  if (!home || $('#decision-board')) return;
  const board = document.createElement('section');
  board.id = 'decision-board';
  board.className = 'panel decision-board';
  board.innerHTML = '<div class="panel-heading"><div><p class="eyebrow">ORDENAR SIN AGOBIO</p><h3>Ahora, después y más adelante</h3></div><span class="coach-badge">SEGÚN TU PROGRESO</span></div><p class="decision-intro">Elige un siguiente paso realista y conserva el resto para cuando tengas tiempo.</p><div class="decision-lanes"><article class="decision-lane now"><span class="lane-label">AHORA</span><strong id="decision-current-title"></strong><small id="decision-current-copy"></small><button type="button" data-action="decision-now">Ir a la misión ↗</button></article><article class="decision-lane next"><span class="lane-label">DESPUÉS</span><strong>Añade una práctica o brecha</strong><small>Guárdala en tu cola local para retomarla otro día.</small><button type="button" data-action="decision-next">Añadir a la cola</button></article><article class="decision-lane later"><span class="lane-label">MÁS ADELANTE</span><strong>Explorar otra tecnología</strong><small>Guarda una idea sin cambiar tu prioridad actual.</small><button type="button" data-action="decision-later">Dejar aparcado</button></article></div><div id="saved-plan-list" class="saved-plan-list"></div>';
  home.appendChild(board);
  renderDecisionBoard();
  renderSavedPlan();
}

function renderDecisionBoard() {
  const next = missionData.find((mission, index) => !state.missions[index]) || missionData[0];
  $('#decision-current-title').textContent = next.title;
  const offers = (state.offers || []).filter(offer => offer.description).length;
  $('#decision-current-copy').textContent = next.duration + ' min · siguiente misión de tu proyecto' + (offers ? ' · conecta con ' + offers + ' ofertas analizadas' : '');
}

function renderSavedPlan() {
  const panel = $('#saved-plan-list');
  if (!panel) return;
  const queue = JSON.parse(localStorage.getItem('miruta-learning-queue') || '[]');
  const later = JSON.parse(localStorage.getItem('miruta-learning-later') || '[]');
  const items = queue.map(item => ({item, lane:'Después'})).concat(later.map(item => ({item, lane:'Aparcado'})));
  panel.innerHTML = '<h4>Tu lista para retomar</h4>' +
    (items.length ? items.map(({item, lane}, index) => '<div class="saved-plan-item"><div><small>' + lane + '</small><strong>' + safeText(item.title) + '</strong></div><button type="button" data-resume-plan="' + index + '">Retomar</button><button type="button" aria-label="Quitar idea" data-remove-plan="' + index + '">×</button></div>').join('') : '<p class="saved-plan-empty">Tu lista está despejada. Añade una idea para otro momento.</p>') +
    '<form class="saved-plan-form" id="saved-plan-form"><label for="new-plan-title">Guardar una idea propia</label><div><input id="new-plan-title" maxlength="90" placeholder="Ej. aprender SQL con un mini proyecto" required /><button type="submit">Añadir</button></div></form>';
}

function mountOfferLinkInput() {
  const panel = $('.offer-input-panel');
  if (!panel || $('#offer-url')) return;
  const block = document.createElement('div');
  block.className = 'offer-link-block';
  block.innerHTML = '<label for="offer-url">Analizar desde el enlace <span>LinkedIn, InfoJobs u otro portal</span></label><div class="offer-link-row"><input id="offer-url" type="url" placeholder="https://www.linkedin.com/jobs/view/..." /><button class="secondary-button" data-action="analyze-offer-link">Analizar enlace</button></div><small id="offer-link-status">Si LinkedIn limita el acceso, podrás pegar aquí el texto de la oferta.</small>';
  const textArea = $('#offer-text');
  panel.insertBefore(block, textArea);
}

function renderRecommendations() {
  const list = $('#recommendation-list');
  if (!list) return;
  list.innerHTML = domain.getDailyRecommendations(state, 45).map((item, index) => `<button class="recommendation" data-recommendation="${index}" data-resource-url="${safeText(item.resourceUrl || '')}"><span class="recommendation-type">${safeText(item.type)}</span><strong>${safeText(item.title)}</strong><small>${safeText(item.reason)}</small><span class="recommendation-arrow">↗</span></button>`).join('');
}

function showView(view) {
  state.view = view;
  $$('.view').forEach((el) => {
    const active = el.id === `view-${view}`;
    el.classList.toggle('active-view', active);
    el.setAttribute('aria-hidden', String(!active));
    if (active) {
      el.classList.remove('view-enter');
      requestAnimationFrame(() => el.classList.add('view-enter'));
    }
  });
  $$('.nav-item').forEach((el) => {
    const active = el.dataset.view === view;
    el.classList.toggle('active', active);
    el.setAttribute('aria-current', active ? 'page' : 'false');
  });
  const labels = { hoy: 'Hoy', proyecto: PROJECT_NAME, entrevista: 'Entrevista', oferta: 'Analizar oferta', perfil: 'Perfil' };
  $('#breadcrumb-current').textContent = labels[view];
  history.replaceState(null, '', `#${view}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMissions() {
  const completed = state.missions.filter(Boolean).length;
  const total = missionData.length;
  const percent = Math.round(100 * completed / total);
  $('.project-progress strong').textContent = $('.stat-card strong').textContent = percent + '%';
  $('.project-progress span').textContent = completed + ' de ' + total + ' misiones';
  $('.project-progress i').style.width = percent + '%';
  $('.progress-ring b').textContent = completed + '/' + total;
  $('.ring-fill').style.strokeDasharray = percent + ' 100';
  renderRecommendations();
  $('#mission-list').innerHTML = missionData.map((mission, index) => {
    const done = state.missions[index];
    const current = !done && state.missions.slice(0, index).every(Boolean);
    return `<div class="mission-item ${done ? 'done' : ''} ${current ? 'current' : ''}"><button class="mission-check" data-mission="${index}" aria-label="${done ? 'Reabrir' : 'Completar'} misión">${done ? '✓' : current ? '›' : ''}</button><div class="mission-info"><strong>${mission.id} · ${mission.title}</strong><small>${mission.description}</small></div><span class="mission-time">${mission.duration} min</span></div>`;
  }).join('');
}

function safeText(value) {
  const span = document.createElement("span");
  span.textContent = String(value ?? "");
  return span.innerHTML;
}

function renderEvidence() {
  const evidence = state.evidence || [];
  $('#evidence-count').textContent = evidence.length;
  $('.stat-card:nth-child(2) strong').textContent = evidence.length;
  $('.stat-card:nth-child(2) .stat-trend').textContent = 'En tu proyecto';
  $('#evidence-list').innerHTML = evidence.length ? evidence.slice().reverse().map((item) => `<div class="evidence-item"><span class="evidence-file">${item.type === 'Código' ? '▤' : '⌁'}</span><div><strong>${safeText(item.title)}</strong><small>${safeText(item.type)} · ${safeText(item.createdAt)}</small></div></div>`).join('') : '<p class="empty-state">Todavía no hay evidencias guardadas.</p>';
}

function renderSavedOffers() {
  const offers = state.offers || [];
  $('#saved-offers-count').textContent = offers.length;
  $('#saved-offer-list').innerHTML = offers.length ? offers.map((offer, index) => ({offer,index})).reverse().map(({offer,index}, displayIndex) => `<button type="button" class="saved-offer ${displayIndex === 0 ? 'active' : ''}" data-open-offer="${index}"><span class="company-logo ${displayIndex % 2 === 0 ? 'blue' : 'orange'}">${safeText((offer.company || 'O').slice(0, 1).toUpperCase())}</span><span class="saved-offer-copy"><strong>${safeText(offer.title)}</strong><small>${safeText(offer.company || 'Fuente pegada')} · ${safeText(offer.createdAt)}</small></span><span aria-hidden="true">›</span></button>`).join('') : '<p class="empty-state">Aún no has guardado ninguna oferta.</p>';
}

function renderOpportunitySnapshot(text) {
  let card = $('#opportunity-card');
  if (!card) {
    card = document.createElement('section');
    card.id = 'opportunity-card';
    card.className = 'opportunity-card';
    $('#offer-results').appendChild(card);
  }
  const snapshot = domain.getOpportunitySnapshot(text, state, 240);
  const targetSalary = Number(localStorage.getItem('miruta-target-salary') || 35000);
  const targetGap = Math.max(0, targetSalary - 37000);
  const goalMessage = targetGap ? `Te separan ${(targetGap / 1000).toLocaleString('es-ES', { maximumFractionDigits: 0 })}k € de la meta inicial de ${targetSalary.toLocaleString('es-ES')} €.` : 'Tu meta está dentro del rango de entrada de esta ruta.';
  card.innerHTML = `<div class="opportunity-head"><div><p class="eyebrow">MAPA DE OPORTUNIDAD</p><h2>Qué puede desbloquear esta oferta</h2><p>Una lectura orientativa para convertir la brecha en un plan. No es una promesa salarial ni una garantía de empleo.</p></div><div class="fit-score"><strong>${snapshot.fit}%</strong><span>encaje estimado</span></div></div><div class="opportunity-metrics"><div class="opportunity-metric"><span class="metric-icon money">€</span><div><strong>${snapshot.salary.junior}</strong><small>entrada orientativa</small></div></div><div class="opportunity-metric"><span class="metric-icon time">◷</span><div><strong>${snapshot.weeks} semanas</strong><small>a 4 h/semana para cerrar brechas</small></div></div><div class="opportunity-metric"><span class="metric-icon gap">◎</span><div><strong>${snapshot.gaps} brechas</strong><small>que merece la pena priorizar</small></div></div></div><div class="goal-row"><label>Tu meta bruta anual<select id="target-salary"><option value="30000" ${targetSalary === 30000 ? 'selected' : ''}>30.000 €</option><option value="35000" ${targetSalary === 35000 ? 'selected' : ''}>35.000 €</option><option value="40000" ${targetSalary === 40000 ? 'selected' : ''}>40.000 €</option><option value="50000" ${targetSalary === 50000 ? 'selected' : ''}>50.000 €</option><option value="65000" ${targetSalary === 65000 ? 'selected' : ''}>65.000 €</option></select></label><span>${goalMessage}</span></div><div class="career-ladder">${snapshot.ladder.map((step, index) => `<div class="ladder-step ${index === 0 ? 'active' : ''}"><span>${step.label}</span><strong>${step.range}</strong><small>${step.note}</small></div>`).join('')}</div><div class="opportunity-foot"><span>Estimación: ${snapshot.assumptions}</span><a href="https://www.adecco.com/-/jssmedia/project/adecco/adecco-es/guia-salarial/pdf/GGSS-2026-COMPLETA_ES-.pdf" target="_blank" rel="noreferrer">Ver referencia salarial ↗</a></div>`;
}

function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  window.clearTimeout(window.__toastTimer); window.__toastTimer = window.setTimeout(() => el.classList.remove('show'), 2800);
}

function openModal(title, copy) { $('#evidence-form').classList.add('hidden'); $('#modal-primary').classList.remove('hidden'); $('#modal-title').textContent = title; $('#modal-copy').textContent = copy; $('#modal').classList.remove('hidden'); }
function openEvidenceModal() { $('#modal-title').textContent = 'Guardar evidencia'; $('#modal-copy').textContent = 'Conserva una prueba breve de lo que sabes hacer. Solo se guarda en este dispositivo.'; $('#evidence-form').classList.remove('hidden'); $('#modal-primary').classList.add('hidden'); $('#evidence-title').value = ''; $('#evidence-note').value = ''; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); $('#evidence-form').classList.add('hidden'); $('#modal-primary').classList.remove('hidden'); }

function analyzeOffer() {
  const text = $('#offer-text').value.trim();
  if (text.length < 30) { toast('Añade un poco más de texto para extraer competencias.'); return; }
  const competencyData = domain.extractCompetencies(text);
  if (!competencyData.length) {
    $('#offer-results').classList.add('hidden');
    state.currentOffer = null;
    toast('Sin competencias reconocidas. Prueba a incluir los requisitos del puesto.');
    return;
  }
  $('#competency-grid').innerHTML = competencyData.map(({ name, copy, type, label }) => `<article class="competency"><div class="competency-head"><h3>${name}</h3><span class="match ${type}">${label}</span></div><p>${copy}</p><label class="competency-check"><input type="checkbox" ${type === 'strong' ? 'checked' : ''} /> Confirmar en mi ruta</label></article>`).join('');
  renderOpportunitySnapshot(text);
  renderLearningRecommendations(text);
  const practices = {
    Docker: 'Crea un contenedor para tu API. Guarda el comando con el que otra persona puede arrancarla.',
    PostgreSQL: 'Modela una tabla de incidencias y escribe una consulta que agrupe los fallos por servicio.',
    Testing: 'Simula una respuesta degradada del servicio. Guarda una prueba que detecte ese fallo.',
    Git: 'Abre una rama para una mejora pequeña. Documenta en el commit cómo la comprobaste.',
    'Servicios cloud': 'Dibuja cómo desplegarías la API, dónde guardarías los datos y cómo consultarías los logs.'
  };
  $$('#competency-grid .competency').forEach((card, index) => {
    const practice = practices[competencyData[index].name];
    if (!practice) return;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Practicar en mi proyecto';
    const description = document.createElement('p');
    description.textContent = practice;
    details.append(summary, description);
    card.append(details);
  });
  $('#offer-results').classList.remove('hidden');
  state.currentOffer = {
    text,
    source: state.pendingOfferUrl ? 'Oferta web' : 'Texto pegado',
    sourceUrl: state.pendingOfferUrl || '',
    analyzedAt: new Date().toISOString()
  };
  toast('Análisis listo. Revisa las competencias antes de guardarlo.');
  setTimeout(() => $('#offer-results').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
}

function renderLearningRecommendations(text) {
  let section = $('#learning-recommendations');
  if (!section) {
    section = document.createElement('section');
    section.id = 'learning-recommendations';
    section.className = 'panel learning-recommendations';
    $('#offer-results').append(section);
  }
  const recommendations = domain.recommendLearning(text);
  section.innerHTML = '<div class="panel-heading"><div><p class="eyebrow">SIGUIENTE PASO</p><h3>Cursos y proyectos para cerrar brechas</h3></div></div>' +
    (recommendations.length ? '<div class="learning-grid">' + recommendations.map(item =>
      '<article class="learning-card"><span>' + safeText(item.competency) + '</span><a href="' + safeText(item.course[1]) + '" target="_blank" rel="noopener noreferrer">' + safeText(item.course[0]) + ' ↗</a><small>' + safeText(item.course[2]) + '</small><p>' + safeText(item.project) + '</p></article>'
    ).join('') + '</div>' : '<p>Las competencias detectadas ya están marcadas como demostradas. Revisa las casillas y añade evidencias.</p>');
}

document.addEventListener('click', (event) => {
  const preset = event.target.closest('[data-focus-min]');
  if (preset) {
    localStorage.setItem('miruta-focus-target', preset.dataset.focusMin);
    renderFocusWidget();
    return;
  }
  const nav = event.target.closest('[data-view]'); if (nav) { showView(nav.dataset.view); return; }
  const savedOffer = event.target.closest('[data-open-offer]');
  if (savedOffer) {
    const offer = state.offers[Number(savedOffer.dataset.openOffer)];
    if (!offer) return;
    showView('oferta');
    $('#offer-text').value = offer.description || '';
    $('#offer-url').value = offer.sourceUrl || '';
    state.pendingOfferUrl = offer.sourceUrl || '';
    if (offer.description) analyzeOffer();
    else toast('Oferta guardada sin descripción. Abre el enlace o pega su texto.');
    return;
  }
  const mission = event.target.closest('[data-mission]');
  if (mission) { const index = Number(mission.dataset.mission); state.missions[index] = !state.missions[index]; domain.saveProgress(state); renderMissions(); toast(state.missions[index] ? 'Misión completada. Guarda una evidencia para fijar el aprendizaje.' : 'Misión reabierta.'); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'start-mission') openModal('Misión preparada', 'Tienes 35 minutos. Cuando termines, registra la decisión que tomaste y qué evidencia quieres conservar.');
  if (action === 'close-modal') closeModal();
  if (action === 'toggle-theme') applyTheme(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
  if (action === 'add-evidence') openEvidenceModal();
  if (action === 'save-evidence') {
    const title = $('#evidence-title').value.trim();
    const note = $('#evidence-note').value.trim();
    if (!title || !note) { toast('Completa el título y la nota breve.'); return; }
    state.evidence = state.evidence || [];
    state.evidence.push({ title, note, type: 'Nota', createdAt: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) });
    domain.saveProgress(state); renderEvidence(); renderRecommendations(); closeModal(); toast('Evidencia guardada en el proyecto.');
  }
  if (action === 'save-answer') { state.interviewAnswer = $('#answer').value; domain.saveProgress(state); toast('Respuesta guardada en tu perfil.'); }
  if (action === 'analyze-offer') analyzeOffer();
  if (action === 'analyze-offer-link') analyzeOfferLink();
  if (action === 'save-offer') {
    if (!state.currentOffer) { toast('Analiza una oferta antes de guardarla.'); return; }
    const firstLine = state.currentOffer.text.split(/[.!?\n]/).find((part) => part.trim()) || 'Oferta analizada';
    state.offers = state.offers || [];
    const savedOffer = {
      title: firstLine.trim().slice(0, 34),
      company: state.currentOffer.sourceUrl ? new URL(state.currentOffer.sourceUrl).hostname.replace(/^www\./, '') : 'Fuente pegada',
      source: state.currentOffer.source,
      sourceUrl: state.currentOffer.sourceUrl,
      description: state.currentOffer.text,
      createdAt: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
    };
    state.offers.push(savedOffer);
    domain.saveProgress(state); renderSavedOffers(); state.pendingOfferUrl = ''; toast('Oferta y enlace guardados.');
  }
  if (action === 'save-offer-link') {
    const input = $('#offer-url');
    try {
      const url = new URL(input.value.trim());
      if (!/^https?:$/.test(url.protocol)) throw new Error('protocol');
      state.offers = state.offers || [];
      state.offers.push({ title: 'Oferta enlazada', company: url.hostname.replace(/^www\./, ''), source: 'Enlace guardado', sourceUrl: url.href, createdAt: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) });
      domain.saveProgress(state); renderSavedOffers(); input.value = ''; toast('Enlace guardado. Pega el texto si el portal requiere sesión.');
    } catch (_) { toast('Introduce un enlace válido que empiece por https://'); }
  }
  if (action === 'focus-log') {
    const focus = readFocusWidget();
    const next = focus.done >= focus.target ? 0 : Math.min(focus.target, focus.done + 15);
    localStorage.setItem('miruta-focus-done', String(next));
    renderFocusWidget();
    toast(next ? 'Bloque registrado. Tu constancia también cuenta.' : 'Nuevo bloque preparado.');
  }
  if (action === 'decision-now') { showView('proyecto'); toast('Misión enfocada: health check.'); }
  if (action === 'decision-next') {
    const queue = JSON.parse(localStorage.getItem('miruta-learning-queue') || '[]');
    const pending = missionData.find((mission,index) => !state.missions[index]);
    queue.push({ title: pending ? 'Practicar: ' + pending.title : 'Revisar evidencias del proyecto', addedAt: new Date().toISOString() });
    localStorage.setItem('miruta-learning-queue', JSON.stringify(queue.slice(-10)));
    renderSavedPlan();
    toast('Guardado en tu cola para después.');
  }
  if (action === 'decision-later') {
    const later = JSON.parse(localStorage.getItem('miruta-learning-later') || '[]');
    later.push({ title: 'Explorar una tecnología nueva', addedAt: new Date().toISOString() });
    localStorage.setItem('miruta-learning-later', JSON.stringify(later.slice(-10)));
    renderSavedPlan();
    toast('Aparcado. Lo tendrás disponible cuando toque.');
  }
  const removePlan = event.target.closest('[data-remove-plan]');
  if (removePlan) {
    const index = Number(removePlan.dataset.removePlan);
    const queue = JSON.parse(localStorage.getItem('miruta-learning-queue') || '[]');
    const later = JSON.parse(localStorage.getItem('miruta-learning-later') || '[]');
    if (index < queue.length) queue.splice(index, 1); else later.splice(index - queue.length, 1);
    localStorage.setItem('miruta-learning-queue', JSON.stringify(queue));
    localStorage.setItem('miruta-learning-later', JSON.stringify(later));
    renderSavedPlan();
    toast('Idea quitada de tu lista.');
  }
  const resumePlan = event.target.closest('[data-resume-plan]');
  if (resumePlan) {
    const index = Number(resumePlan.dataset.resumePlan);
    const queue = JSON.parse(localStorage.getItem('miruta-learning-queue') || '[]');
    const later = JSON.parse(localStorage.getItem('miruta-learning-later') || '[]');
    const item = index < queue.length ? queue[index] : later[index - queue.length];
    const mission = item && missionData.find(entry => item.title.includes(entry.title));
    if (item) {
      if (mission) {
        showView('proyecto');
        toast('Retoma ' + mission.title + ' en tu proyecto.');
      } else {
        localStorage.setItem('miruta-focus-task', item.title);
        localStorage.setItem('miruta-focus-done', '0');
        renderFocusWidget();
        showView('hoy');
        $('#focus-widget').scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast('Sesión preparada: ' + item.title);
      }
    }
  }
  if (action === 'export-data') { const blob = new Blob([JSON.stringify(domain.makeExport(state), null, 2)], { type: 'application/json' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'mi-ruta-tech-progreso.json'; link.click(); URL.revokeObjectURL(link.href); toast('Progreso exportado.'); }
  if (action === 'import-data') { $('#import-file').click(); }
  if (event.target.closest('.toggle')) { event.target.closest('.toggle').classList.toggle('on'); toast('Preferencia actualizada.'); }
  const recommendation = event.target.closest('[data-recommendation]');
  if (recommendation) {
    const item = domain.getDailyRecommendations(state, 45)[Number(recommendation.dataset.recommendation)];
    if (!item) return;
    if (item.resourceUrl) window.open(item.resourceUrl, '_blank', 'noopener,noreferrer');
    const view = item.type === 'Entrevista' ? 'entrevista' : 'proyecto';
    localStorage.setItem('miruta-next-action', JSON.stringify({ title: item.title, type: item.type, reason: item.reason }));
    showView(view);
    toast(`${item.title}. ${item.reason}`);
  }
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'saved-plan-form') return;
  event.preventDefault();
  const input = $('#new-plan-title');
  const title = input.value.trim();
  if (!title) return;
  const queue = JSON.parse(localStorage.getItem('miruta-learning-queue') || '[]');
  queue.push({ title, addedAt: new Date().toISOString() });
  localStorage.setItem('miruta-learning-queue', JSON.stringify(queue.slice(-10)));
  renderSavedPlan();
  toast('Idea guardada para retomarla más adelante.');
});

async function analyzeOfferLink() {
  const input = $('#offer-url');
  let url;
  try {
    url = new URL(input.value.trim());
    if (url.protocol !== 'https:' || !/(^|\.)linkedin\.com$|(^|\.)infojobs\.net$/.test(url.hostname)) throw new Error();
  } catch (_) {
    toast('Pega una URL HTTPS válida de LinkedIn o InfoJobs.');
    return;
  }
  $('#offer-link-status').textContent = 'Intentando acceder a la oferta…';
  try {
    const response = await fetch(url.href);
    if (!response.ok) throw new Error();
    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const text = (doc.querySelector('main')?.innerText || doc.body.innerText || '').trim();
    if (text.length < 120) throw new Error();
    $('#offer-text').value = text.slice(0, 12000);
    $('#offer-link-status').textContent = 'Texto recuperado. Revisamos requisitos y recomendaciones.';
    analyzeOffer();
  } catch (_) {
    $('#offer-link-status').textContent = 'LinkedIn suele bloquear la lectura desde otra web. Copia y pega aquí la descripción para analizarla. El enlace queda guardado.';
    state.pendingOfferUrl = url.href;
    $('#offer-text').focus();
    toast('El portal no permite acceso directo. Pega el texto de la oferta.');
  }
}

document.addEventListener('change', (event) => {
  if (!event.target.matches('#target-salary')) return;
  localStorage.setItem('miruta-target-salary', event.target.value);
  if (state.currentOffer) renderOpportunitySnapshot(state.currentOffer.text);
  toast('Meta salarial actualizada.');
});

applyProjectName();
$('.welcome-row .eyebrow').textContent = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long', day: 'numeric', month: 'long'
}).format(new Date()).toLocaleUpperCase('es-ES');
mountThemeToggle();
mountCoach();
mountFocusWidget();
mountDecisionBoard();
window.addEventListener('storage', renderSavedPlan);
mountOfferLinkInput();
const initialView = location.hash.slice(1);
if (['hoy','proyecto','entrevista','oferta','perfil'].includes(initialView)) showView(initialView);
renderMissions();
renderEvidence();
renderSavedOffers();
if (state.interviewAnswer) $('#answer').value = state.interviewAnswer;
$('#import-file').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const imported = domain.importProgress(JSON.parse(await file.text()));
    state.missions = imported.missions;
    state.interviewAnswer = imported.interviewAnswer;
    state.evidence = imported.evidence || [];
    state.offers = imported.offers || [];
    domain.saveProgress(state);
    $('#answer').value = state.interviewAnswer;
    renderMissions(); renderEvidence(); renderSavedOffers();
    toast('Progreso importado correctamente.');
  } catch (error) {
    toast(`No se pudo importar: ${error.message}`);
  } finally {
    event.target.value = '';
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
