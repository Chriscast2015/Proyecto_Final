import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

const checks = [];

function check(name, condition, file) {
  checks.push({ name, file, pass: Boolean(condition) });
}

const indexHtml = read('index.html');
const app = read('src/App.jsx');
const login = read('src/pages/LoginPage.jsx');
const dashboard = read('src/pages/Dashboard.jsx');
const subjectCard = read('src/components/SubjectCard.jsx');
const layout = read('src/components/Layout.jsx');
const accessibility = read('src/components/AccessibilityConfig.jsx');
const header = read('src/components/Header.jsx');
const css = read('src/index.css');

const subjectFiles = [
  ['Filosofía', 'src/pages/Filosofia.jsx'],
  ['Historia', 'src/pages/Historia.jsx'],
  ['Inglés', 'src/pages/Ingles.jsx'],
  ['Ciencias Naturales', 'src/pages/CienciasNaturales.jsx'],
];

check('El documento declara idioma español', indexHtml.includes('<html lang="es">'), 'index.html');
check('El título base identifica EduSupport', indexHtml.includes('<title>EduSupport</title>'), 'index.html');
check('Login define título de página', login.includes("document.title = 'Iniciar sesión | EduSupport'"), 'src/pages/LoginPage.jsx');
check('Dashboard define título de página', dashboard.includes("document.title = 'Panel de materias | EduSupport'"), 'src/pages/Dashboard.jsx');
check('Login usa main semántico', /<main className="login-container">/.test(login), 'src/pages/LoginPage.jsx');
check('Layout expone un único main para vistas autenticadas', /<main style=/.test(layout) && !layout.includes('role="main"'), 'src/components/Layout.jsx');
check('Login asocia etiquetas con campos', ['htmlFor="email"', 'id="email"', 'htmlFor="pwd"', 'id="pwd"'].every((text) => login.includes(text)), 'src/pages/LoginPage.jsx');
check('Errores de login son anunciables', login.includes('role="alert"') && login.includes('aria-live="assertive"'), 'src/pages/LoginPage.jsx');
check('Campos de login exponen estado inválido', login.includes('aria-invalid={Boolean(emailError)}') && login.includes('aria-invalid={Boolean(pwdError)}'), 'src/pages/LoginPage.jsx');
check('Materias del dashboard están en navegación', dashboard.includes('<nav className="subjects-grid" aria-label="Materias disponibles">'), 'src/pages/Dashboard.jsx');
check('Tarjetas de materia son enlaces reales', subjectCard.includes('<Link className="subject-card"') && !subjectCard.includes('role="button"'), 'src/components/SubjectCard.jsx');
check('Iconos de tarjetas son decorativos para tecnologías de asistencia', subjectCard.includes('aria-hidden="true"'), 'src/components/SubjectCard.jsx');
check('Header persistente incluye navegación principal', header.includes('<nav aria-label="Navegación principal">'), 'src/components/Header.jsx');
check('Panel de accesibilidad es diálogo modal nombrado y descrito', accessibility.includes('role="dialog"') && accessibility.includes('aria-modal="true"') && accessibility.includes('aria-labelledby="accessibility-dialog-title"') && accessibility.includes('aria-describedby="accessibility-dialog-description"'), 'src/components/AccessibilityConfig.jsx');
check('Escape cierra el diálogo de accesibilidad', accessibility.includes("event.key === 'Escape'") && accessibility.includes('handleCancel();'), 'src/components/AccessibilityConfig.jsx');
check('El foco vuelve al botón que abrió el panel', accessibility.includes('initialFocusRef.current.focus()'), 'src/components/AccessibilityConfig.jsx');
check('Tamaño de texto y alto contraste persisten en sesión local', app.includes("localStorage.setItem('eduSupportAccessibility'") && app.includes("localStorage.getItem('eduSupportAccessibility'"), 'src/App.jsx');
check('Alto contraste tiene botones blancos con texto negro', css.includes('body.high-contrast button') && css.includes('background-color: #ffffff !important;') && css.includes('color: #000000 !important;'), 'src/index.css');

for (const [title, file] of subjectFiles) {
  const source = read(file);
  check(`${title}: define título de página`, source.includes(`document.title = "${title} | EduSupport"`), file);
  check(`${title}: tiene header con h1`, source.includes('<header style={styles.pageHeader}>') && source.includes('<h1 id="subject-title"'), file);
  check(`${title}: breadcrumb dentro de nav`, source.includes('<nav aria-label="Migas de pan">') && source.includes('aria-current="page"'), file);
  check(`${title}: volver al dashboard es enlace real`, source.includes('<Link className="back-dashboard-link" to="/dashboard"'), file);
  check(`${title}: audio tiene nombre accesible`, source.includes('aria-label={`Audio de ${mod.title}`}'), file);
  check(`${title}: transcripción es región anunciable`, source.includes('role="region"') && source.includes('aria-live="polite"') && source.includes('aria-labelledby={transcriptTitleId}'), file);
}

const failed = checks.filter((item) => !item.pass);

for (const item of checks) {
  const mark = item.pass ? 'OK' : 'FAIL';
  console.log(`${mark} ${item.name} (${item.file})`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length} comprobaciones fallaron.`);
  process.exit(1);
}

console.log(`\n${checks.length} comprobaciones de accesibilidad pasaron.`);
