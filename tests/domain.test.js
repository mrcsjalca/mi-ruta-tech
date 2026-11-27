const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function loadDomain() {
  const values = new Map();
  const context = {
    window: {},
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value))
    }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('dist/domain.js', 'utf8'), context);
  return context.window.MiRutaDomain;
}

test('extrae solo competencias presentes en la oferta', () => {
  const domain = loadDomain();
  const result = domain.extractCompetencies('Buscamos experiencia con AWS, GitHub y observabilidad.');
  assert.deepEqual(JSON.parse(JSON.stringify(result.map((item) => item.name))), ['Servicios cloud', 'Git', 'Observabilidad']);
});

test('evita atribuir competencias ausentes', () => {
  const domain = loadDomain();
  const result = domain.extractCompetencies('Puesto de entrada en un equipo pequeño.');
  assert.equal(result.length, 0);
  assert.equal(domain.extractCompetencies('Marketing digital y estrategia').length, 0);
});

test('rechaza un progreso con esquema incompatible', () => {
  const domain = loadDomain();
  assert.throws(() => domain.importProgress({ app: 'otra-app', schemaVersion: 1, missions: [] }));
});

test('mantiene el progreso y la respuesta en la exportación', () => {
  const domain = loadDomain();
  const progress = { missions: [true, false, true, false, false, false, false, false], interviewAnswer: 'Investigué los logs antes de cambiar el código.', evidence: [], offers: [] };
  const exported = domain.makeExport(progress);
  const imported = domain.importProgress(exported);
  assert.deepEqual(JSON.parse(JSON.stringify(imported)), progress);
});

test('calcula una oportunidad con salario orientativo y tiempo de cierre', () => {
  const domain = loadDomain();
  const snapshot = domain.getOpportunitySnapshot('Kotlin, APIs REST, Docker, PostgreSQL y testing', { missions: [true, true, true, false, false, false, false, false], evidence: [], interviewAnswer: '' }, 240);
  assert.equal(snapshot.salary.junior, '26–37k €');
  assert.ok(snapshot.weeks >= 3);
  assert.ok(snapshot.gaps >= 1);
});

test('recomienda recursos según las brechas detectadas en la oferta', () => {
  const domain = loadDomain();
  const recommendations = domain.recommendLearning('Buscamos Docker, PostgreSQL y testing.');
  assert.deepEqual(JSON.parse(JSON.stringify(recommendations.map(item => item.competency))), ['Docker', 'PostgreSQL', 'Testing']);
  assert.ok(recommendations.every(item => item.course[1].startsWith('https://') && item.project));
});

test('prioriza una brecha repetida en varias ofertas guardadas', () => {
  const domain = loadDomain();
  const progress = {
    missions: [true, true, true, false, false, false, false, false],
    evidence: [],
    interviewAnswer: '',
    offers: [
      { description: 'Buscamos experiencia en Docker y Testing.' },
      { description: 'Se valoran Docker, PostgreSQL y Testing.' }
    ]
  };
  const suggestions = domain.getDailyRecommendations(progress, 45);
  assert.equal(suggestions.at(-1).title, 'Refuerza Docker');
  assert.match(suggestions.at(-1).reason, /2 oferta/);
});
