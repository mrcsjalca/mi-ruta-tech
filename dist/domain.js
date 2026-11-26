/*
 * Mi Ruta Tech · dominio compartible
 *
 * Esta capa no conoce el DOM. En Kotlin Multiplatform puede convertirse en
 * `shared` conservando los mismos modelos, reglas y casos de uso.
 */
(function () {
  const missions = [
    { id: '01', title: 'Mapa de arquitectura', description: 'Dibuja cómo se comunican los servicios del proyecto', duration: 30 },
    { id: '02', title: 'Levanta el entorno local', description: 'Configura Docker Compose y verifica los servicios', duration: 25 },
    { id: '03', title: 'Registra lo que ocurre', description: 'Añade logs útiles para investigar un incidente', duration: 35 },
    { id: '04', title: 'Define una alerta para el proyecto', description: 'Crea un health check y decide cuándo avisar', duration: 35 },
    { id: '05', title: 'Prueba el caso que falla', description: 'Escribe un test para una respuesta degradada', duration: 30 },
    { id: '06', title: 'Documenta tu decisión', description: 'Explica el porqué de tu solución en una nota técnica', duration: 20 },
    { id: '07', title: 'Simula un incidente', description: 'Responde a una caída y prioriza tus acciones', duration: 40 },
    { id: '08', title: 'Prepara tu historia', description: 'Convierte el proyecto en una respuesta de entrevista', duration: 25 }
  ];

  const competencyCatalog = [
    { name: 'Kotlin', keywords: ['kotlin'], copy: 'Lo has usado en el proyecto práctico.', type: 'strong', label: 'Lo demuestras' },
    { name: 'APIs REST', keywords: ['api rest', 'apis rest', 'rest api', 'rest'], copy: 'Tienes una evidencia relacionada.', type: 'strong', label: 'Lo demuestras' },
    { name: 'Docker', keywords: ['docker', 'docker compose'], copy: 'Aparece en tu perfil, falta reforzar.', type: 'partial', label: 'En progreso' },
    { name: 'PostgreSQL', keywords: ['postgresql', 'postgres'], copy: 'No hay evidencia guardada todavía.', type: 'gap', label: 'Brecha' },
    { name: 'Testing', keywords: ['testing', 'test', 'pruebas'], copy: 'Tienes una misión pendiente.', type: 'partial', label: 'En progreso' },
    { name: 'Servicios cloud', keywords: ['cloud', 'aws', 'azure', 'gcp'], copy: 'No hay evidencia guardada todavía.', type: 'gap', label: 'Brecha' },
    { name: 'Git', keywords: ['git', 'github', 'gitlab'], copy: 'Puedes añadir una evidencia de tu repositorio.', type: 'partial', label: 'En progreso' },
    { name: 'Observabilidad', keywords: ['monitorización', 'monitorizacion', 'observabilidad', 'logs', 'health check'], copy: 'Tu proyecto práctico ya contiene prácticas relacionadas.', type: 'strong', label: 'Lo demuestras' }
  ];

  function defaultProgress() {
    return {
      missions: [true, true, true, false, false, false, false, false],
      interviewAnswer: '',
      evidence: [
        { title: 'Diagrama de arquitectura', type: 'Decisión', createdAt: '2026-11-24' },
        { title: 'Endpoint /health', type: 'Código', createdAt: '2026-11-22' }
      ],
      offers: [
        { title: 'Backend Developer Junior', company: 'Nova Systems', source: 'Oferta guardada de ejemplo', createdAt: '2026-11-26' },
        { title: 'Cloud Trainee', company: 'Kairós Tech', source: 'Oferta guardada de ejemplo', createdAt: '2026-11-20' }
      ]
    };
  }

  function normalise(text) {
    return String(text || '').toLocaleLowerCase('es-ES').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function extractCompetencies(text) {
    const normalised = normalise(text);
    const matched = competencyCatalog.filter((item) => item.keywords.some((keyword) => normalised.includes(normalise(keyword))));
    return matched.length ? matched : competencyCatalog.slice(0, 3);
  }

  function validateProgress(candidate) {
    return Boolean(candidate && Array.isArray(candidate.missions) && candidate.missions.length === missions.length && candidate.missions.every((value) => typeof value === 'boolean'));
  }

  function readProgress() {
    try {
      const raw = localStorage.getItem('miruta-progress');
      const parsed = raw ? JSON.parse(raw) : defaultProgress();
      return validateProgress(parsed) ? parsed : defaultProgress();
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress(progress) {
    const safeProgress = {
      missions: progress.missions.slice(0, missions.length),
      interviewAnswer: String(progress.interviewAnswer || ''),
      evidence: Array.isArray(progress.evidence) ? progress.evidence.slice(0, 50) : [],
      offers: Array.isArray(progress.offers) ? progress.offers.slice(0, 20) : []
    };
    localStorage.setItem('miruta-progress', JSON.stringify(safeProgress));
    localStorage.setItem('miruta-missions', JSON.stringify(safeProgress.missions));
  }

  function makeExport(progress) {
    return {
      schemaVersion: 1,
      app: 'mi-ruta-tech',
      exportedAt: new Date().toISOString(),
      missions: progress.missions,
      interviewAnswer: progress.interviewAnswer || '',
      evidence: progress.evidence || [],
      offers: progress.offers || [],
      preferences: 'local'
    };
  }

  function importProgress(payload) {
    if (!payload || payload.app !== 'mi-ruta-tech' || payload.schemaVersion !== 1) throw new Error('Formato no compatible');
    const candidate = { missions: payload.missions, interviewAnswer: payload.interviewAnswer || '', evidence: payload.evidence || [], offers: payload.offers || [] };
    if (!validateProgress(candidate)) throw new Error('El archivo no contiene un progreso válido');
    return candidate;
  }

  function getDailyRecommendations(progress, minutesAvailable = 45) {
    const nextIndex = progress.missions.findIndex((done) => !done);
    const nextMission = missions[nextIndex === -1 ? 0 : nextIndex];
    const recommendations = [];
    if (nextMission.duration <= minutesAvailable) {
      recommendations.push({ title: `Completa ${nextMission.title}`, type: 'Misión', reason: `Cabe en tus ${minutesAvailable} minutos disponibles y desbloquea la siguiente evidencia.` });
    } else {
      recommendations.push({ title: 'Divide la siguiente misión', type: 'Plan', reason: `Hoy tienes ${minutesAvailable} minutos; empieza por una parte de ${nextMission.title}.` });
    }
    if (!(progress.evidence || []).length || (progress.evidence || []).length < 4) {
      recommendations.push({ title: 'Guarda una evidencia', type: 'Proyecto', reason: 'Una nota breve convierte lo que haces en algo que podrás enseñar en una entrevista.' });
    }
    if (!progress.interviewAnswer) {
      recommendations.push({ title: 'Esboza una respuesta', type: 'Entrevista', reason: 'Ya tienes contexto de proyecto suficiente para practicar una historia real.' });
    }
    return recommendations.slice(0, 3);
  }

  function getOpportunitySnapshot(offerText, progress, minutesPerWeek = 240) {
    const competencies = extractCompetencies(offerText);
    const gaps = competencies.filter((item) => item.type !== 'strong');
    const weeklyHours = Math.max(1, minutesPerWeek / 60);
    const weeks = Math.max(3, Math.ceil((gaps.length * 6 + 12) / weeklyHours));
    return {
      fit: Math.max(18, Math.round(((competencies.length - gaps.length * 0.55) / competencies.length) * 100)),
      gaps: gaps.length,
      weeks,
      salary: {
        junior: '26–37k €',
        mid: '38–55k €',
        senior: '60–75k €'
      },
      ladder: [
        { label: 'Entrada', range: '26–37k €', note: 'Primer puesto backend / Java-Kotlin' },
        { label: 'Consolidación', range: '38–55k €', note: '2–5 años y autonomía técnica' },
        { label: 'Senior', range: '60–75k €', note: 'Diseño, fiabilidad y liderazgo técnico' }
      ],
      assumptions: `${weeklyHours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h/semana, brechas detectadas por reglas y práctica con evidencias.`
    };
  }

  window.MiRutaDomain = { missions, extractCompetencies, readProgress, saveProgress, makeExport, importProgress, getDailyRecommendations, getOpportunitySnapshot };
})();
