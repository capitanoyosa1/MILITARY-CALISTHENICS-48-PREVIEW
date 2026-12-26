'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const htmlPath = path.join(__dirname, '..', 'app-premium.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const checks = [];
function check(name, fn) { fn(); checks.push(name); }

check('Existe un script inline no vacío y su sintaxis es válida', () => {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1]).filter(source => source.trim());
  assert.ok(scripts.length > 0, 'No se encontró JavaScript inline');
  new vm.Script(scripts.at(-1), { filename: 'app-premium.html:inline-script.js' });
});
check('La aprobación exige ruta de imagen y texto alternativo', () => {
  assert.match(html, /typeof item\.image==='string'&&item\.image\.trim\(\)/);
  assert.match(html, /typeof item\.imageAlt==='string'&&item\.imageAlt\.trim\(\)/);
});
check('La aprobación exige estado de ficha y revisión clínica aprobados', () => {
  assert.match(html, /item\.status==='Aprobada'/);
  assert.match(html, /item\.clinicalReview\.status==='Aprobada'/);
});
check('La aprobación exige revisor y fecha de revisión', () => {
  assert.match(html, /item\.clinicalReview\.reviewer\.trim\(\)/);
  assert.match(html, /item\.clinicalReview\.reviewDate\.trim\(\)/);
});
check('Las tarjetas aplican la condición central de aprobación', () => {
  assert.match(html, /const approved=isGuideApproved\(item\)/);
});
check('El detalle individual aplica la condición central de aprobación', () => {
  assert.match(html, /function showGuide\(id\)/);
  assert.match(html, /const approved=isGuideApproved\(item\)/);
});
check('La biblioteca y sus etiquetas dependen de la aprobación real', () => {
  assert.match(html, /all\.filter\(isGuideApproved\)/);
  assert.match(html, /isGuideApproved\(x\)\?'Guía visual aprobada':'Ficha pendiente de aprobación'/);
});
check('La cobertura diaria cuenta únicamente fichas aprobadas', () => {
  assert.match(html, /approvedCount=dayCards\.filter\(card=>[\s\S]*?isGuideApproved\(item\)/);
});
check('Los nombres se resuelven por coincidencia exacta normalizada', () => {
  assert.match(html, /catalog\.find\(x=>normalizeMovementName\(x\.name\)===normalizedLabel\)/);
});
check('No queda alias cruzado entre los dos movimientos de elevación de puntas', () => {
  assert.doesNotMatch(html, /const aliases\s*=/);
});
check('La dosis diaria se presenta separada del nombre y de la imagen', () => {
  assert.match(html, /Cantidad de hoy:/);
});
check('Las fichas pendientes no se presentan como instrucciones para ejercitarse', () => {
  assert.match(html, /No usar como instrucción de ejercicio/);
  assert.match(html, /No realices un movimiento basándote solo en una ficha pendiente/);
});
check('La biblioteca advierte explícitamente que una ficha pendiente no es una instrucción', () => {
  assert.ok(html.includes('id="guideLibraryNotice" role="status"'));
  assert.ok(html.includes('Una ficha pendiente no es una instrucción para realizar el ejercicio.'));
});
check('La biblioteca informa el total, las aprobadas y las pendientes desde el catálogo', () => {
  assert.ok(html.includes('fichas catalogadas'));
  assert.ok(html.includes('ilustraciones aprobadas'));
  assert.ok(html.includes("' pendientes</div>"));
});
check('La búsqueda de biblioteca filtra por nombre y categoría', () => {
  assert.ok(html.includes("all.filter(x=>(x.name+' '+x.category).toLowerCase().includes(term))"));
  assert.ok(html.includes('Sin resultados.'));
});
check('El detalle distingue la ficha pendiente y no inventa revisor ni fecha', () => {
  assert.ok(html.includes("item.status||'Pendiente'"));
  assert.ok(html.includes("'Sin registrar'"));
  assert.ok(html.includes('Revisor: '));
  assert.ok(html.includes('Fecha: '));
});
check('La ficha pendiente mantiene el aviso de no usarla como instrucción', () => {
  assert.ok(html.includes('Pendiente de revisión y aprobación. No usar como instrucción de ejercicio.'));
});


check('La pestaña Calendario abre una cuadrícula de los 84 días', () => {
  assert.ok(html.includes('id="calendarView"'));
  assert.ok(html.includes('id="calendarGrid"'));
  assert.match(html, /Array\.from\(\{length:84\}/);
  assert.match(html, /function openCalendar\(\)/);
});
check('Seleccionar un día del calendario abre la rutina correspondiente', () => {
  assert.match(html, /data-calendar-day/);
  assert.match(html, /show\(day\)/);
  assert.match(html, /else if\(v==='calendar'\)\{openCalendar\(\);?\}/);
});
check('Las vistas de calendario, rutina y biblioteca se ocultan al cambiar de sección', () => {
  assert.match(html, /function openRoutine\(\)[\s\S]*?calendarView'[\s\S]*?classList\.add\('hidden'\)/);
  assert.match(html, /function openGuides\(\)[\s\S]*?calendarView'[\s\S]*?classList\.add\('hidden'\)/);
});

check('El resumen diario no suma números de dosis como si fueran repeticiones', () => {
  const routines = fs.readFileSync(path.join(__dirname, '..', 'routines-84.js'), 'utf8');
  assert.match(routines, /mobilityMovements:mob\.length/);
  assert.match(routines, /functionalMovements:fun\.length/);
  assert.doesNotMatch(routines, /sumDose|matches\.reduce\(\(a,b\)=>a\+Number\(b\),0\)/);
});
check('La métrica de resistencia conserva segundos y no comparte escala gráfica con movimientos', () => {
  const routines = fs.readFileSync(path.join(__dirname, '..', 'routines-84.js'), 'utf8');
  assert.match(routines, /resistanceSeconds:res/);
  assert.match(routines, /segundos programados/);
  assert.match(routines, /movimientos indicados/);
  assert.doesNotMatch(routines, /achievement-track|chartMax|value\/chartMax/);
});
check('La métrica de trabajo muscular cuenta ejercicios, sin sumar segundos ni series como repeticiones', () => {
  const routines = fs.readFileSync(path.join(__dirname, '..', 'routines-84.js'), 'utf8');
  assert.match(routines, /muscleExercises:mus\.length/);
  assert.match(routines, /ejercicios indicados/);
});
check('Las métricas de los 84 días conservan la etapa y unidades previstas', () => {
  const routines = fs.readFileSync(path.join(__dirname, '..', 'routines-84.js'), 'utf8');
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(routines, context);
  const metrics = context.window.MC48_getDailyMetrics;
  assert.equal(typeof metrics, 'function');
  for (let day = 1; day <= 84; day++) {
    const row = metrics(day);
    const expectedStage = day <= 21 ? 1 : day <= 42 ? 2 : day <= 63 ? 3 : 4;
    assert.equal(row.day, day);
    assert.equal(row.week, Math.ceil(day / 7));
    assert.equal(row.stage, expectedStage);
    for (const key of ['mobilityMovements', 'resistanceSeconds', 'functionalMovements', 'muscleExercises']) {
      assert.equal(Number.isInteger(row[key]), true, 'Métrica no entera: ' + key + ', día ' + day);
      assert.ok(row[key] >= 0, 'Métrica negativa: ' + key + ', día ' + day);
    }
  }
  assert.equal(metrics(21).stage, 1);
  assert.equal(metrics(22).stage, 2);
  assert.equal(metrics(42).stage, 2);
  assert.equal(metrics(43).stage, 3);
  assert.equal(metrics(63).stage, 3);
  assert.equal(metrics(64).stage, 4);
  assert.equal(metrics(84).stage, 4);
});
check('El contenido de rutina se activa en la etapa correcta y no aparece antes', () => {
  const routines = fs.readFileSync(path.join(__dirname, '..', 'routines-84.js'), 'utf8');
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(routines, context);
  const render = context.window.MC48_renderRoutine;
  const day1 = render(1);
  const day22 = render(22);
  const day43 = render(43);
  const day64 = render(64);
  assert.doesNotMatch(day1, /<h3>Resistencia<\/h3>/);
  assert.doesNotMatch(day1, /<h3>Fuerza funcional<\/h3>/);
  assert.doesNotMatch(day1, /<h3>Trabajo muscular por grupos<\/h3>/);
  assert.match(day22, /<h3>Resistencia<\/h3>/);
  assert.doesNotMatch(day22, /<h3>Fuerza funcional<\/h3>/);
  assert.match(day43, /<h3>Resistencia<\/h3>/);
  assert.match(day43, /<h3>Fuerza funcional<\/h3>/);
  assert.doesNotMatch(day43, /<h3>Trabajo muscular por grupos<\/h3>/);
  assert.match(day64, /<h3>Trabajo muscular por grupos<\/h3>/);
});
check('El selector y el calendario de 84 días llaman al mismo renderizador de día', () => {
  assert.match(html, /select\.addEventListener\('change',\(\)=>show\(select\.value\)\)/);
  assert.match(html, /data-calendar-day/);
  assert.match(html, /const day=Number\(button\.dataset\.calendarDay\)[\s\S]*?show\(day\)/);
  assert.match(html, /document\.getElementById\('openDay'\)\.addEventListener\('click',[\s\S]*?show\(select\.value\)/);
});
check('Los botones anterior y siguiente actualizan el día mediante la misma función', () => {
  assert.match(html, /prevDay'[\s\S]*?show\(Math\.max\(1,Number\(select\.value\)-1\)\)/);
  assert.match(html, /nextDay'[\s\S]*?show\(Math\.min\(84,Number\(select\.value\)\+1\)\)/);
});
check('La sección Aviso oculta rutina, calendario y biblioteca para evitar vistas superpuestas', () => {
  assert.match(html, /else if\(v==='notes'\)\{[\s\S]*?guideLibrary'[\s\S]*?classList\.add\('hidden'\)[\s\S]*?calendarView'[\s\S]*?classList\.add\('hidden'\)[\s\S]*?routine'[\s\S]*?classList\.add\('hidden'\)/);
});
check('El calendario identifica el día seleccionado con aria-pressed y actualiza el estado al cambiar de día', () => {
  assert.match(html, /data-calendar-day[\s\S]*?aria-pressed=/);
  assert.match(html, /querySelectorAll\('\[data-calendar-day\]'\)[\s\S]*?setAttribute\('aria-pressed'/);
  assert.match(html, /calendar-day\[aria-pressed="true"\]/);
});
check('La navegación comunica la sección activa con aria-current y sincroniza el estado visual', () => {
  assert.match(html, /data-nav="home" aria-current="page"/);
  assert.match(html, /function setNav\(active\)[\s\S]*?b\.classList\.toggle\('active',selected\)[\s\S]*?b\.setAttribute\('aria-current','page'\)[\s\S]*?b\.removeAttribute\('aria-current'\)/);
});
check('La navegación inferior ofrece un indicador de foco visible para teclado', () => {
  assert.match(html, /\.nav button:focus-visible\{outline:2px solid var\(--gold\);outline-offset:2px;border-radius:10px\}/);
});
check('Los botones de navegación inferior mantienen un área táctil mínima de 48 px', () => {
  assert.match(html, /\.nav button\{flex:1;min-height:48px;/);
});

check('El calendario conserva columnas táctiles de al menos 40 px en pantallas estrechas y permite desplazamiento horizontal', () => {
  assert.match(html, /\.calendar-grid\{[^}]*grid-template-columns:repeat\(7,minmax\(40px,1fr\)\)[^}]*overflow-x:auto/);
  assert.match(html, /\.calendar-day\{min-height:40px\}/);
});

check('La interfaz compacta adapta encabezado, paneles, selector y navegación a pantallas de hasta 380 px', () => {
  assert.match(html, /@media\(max-width:380px\)\{[\s\S]*?\.shell\{padding-left:12px;padding-right:12px\}[\s\S]*?\.navinner\{gap:4px\}[\s\S]*?\.nav button\{min-width:0;[^}]*white-space:normal/);
  assert.match(html, /\.dayselect\{padding:10px 7px;font-size:13px\}/);
});

check('Las tarjetas de ejercicios, dosis y avisos permiten ajustar y partir texto largo sin desbordar', () => {
  assert.match(html, /\.exercise\{min-width:0\}/);
  assert.match(html, /\.exercise>strong\{overflow-wrap:anywhere;line-height:1\.35\}/);
  assert.match(html, /\.exercise>\.muted\{overflow-wrap:anywhere\}/);
  assert.match(html, /\.guide span\{min-width:0;overflow-wrap:anywhere\}/);
  assert.match(html, /\.accordion summary\{min-width:0;overflow-wrap:anywhere\}/);
});


check('Inicio restaura la vista de rutina y oculta calendario y biblioteca', () => {
  const home = html.slice(html.indexOf("else if(v==='home'){"), html.indexOf("else if(v==='notes'){"));
  assert.ok(home.includes("guideLibrary').classList.add('hidden')"));
  assert.ok(home.includes("calendarView').classList.add('hidden')"));
  assert.ok(home.includes("routine').classList.remove('hidden')"));
});
check('Rutina y biblioteca ocultan las otras vistas principales antes de mostrarse', () => {
  const routine = html.slice(html.indexOf('function openRoutine()'), html.indexOf('function openCalendar()'));
  const guides = html.slice(html.indexOf('function openGuides()'), html.indexOf('function showGuide('));
  assert.ok(routine.includes("guideLibrary').classList.add('hidden')"));
  assert.ok(routine.includes("calendarView').classList.add('hidden')"));
  assert.ok(routine.includes("routine').classList.remove('hidden')"));
  assert.ok(guides.includes("calendarView').classList.add('hidden')"));
  assert.ok(guides.includes("routine').classList.add('hidden')"));
  assert.ok(guides.includes("box.classList.remove('hidden')"));
});
check('Abrir un día desde Ver restaura la rutina y oculta la biblioteca', () => {
  const handlerStart = html.indexOf("document.getElementById('openDay').addEventListener");
  const handler = html.slice(handlerStart, html.indexOf("document.getElementById('guideSearch')", handlerStart));
  assert.ok(handler.includes("guideLibrary').classList.add('hidden')"));
  assert.ok(handler.includes("routine').classList.remove('hidden')"));
  assert.ok(handler.includes("show(select.value)"));
});

check('Anterior y siguiente respetan los límites de los 84 días', () => {
  assert.ok(html.includes("getElementById('prevDay').addEventListener('click',()=>show(Math.max(1,Number(select.value)-1)))"));
  assert.ok(html.includes("getElementById('nextDay').addEventListener('click',()=>show(Math.min(84,Number(select.value)+1)))"));
});
check('Cambiar el día sincroniza selector, etiquetas y estado accesible del calendario', () => {
  const start = html.indexOf('function show(day)');
  const end = html.indexOf('function ', start + 10);
  const showBody = html.slice(start, end > start ? end : start + 1800);
  assert.ok(showBody.includes('select.value=day'));
  assert.ok(showBody.includes("setAttribute('aria-pressed'"));
  assert.ok(showBody.includes("getElementById('dayMeta').textContent='Día '+day+' / 84'"));
});
check('La navegación identifica la sección activa para tecnologías de asistencia', () => {
  const start = html.indexOf('function setNav(');
  const end = html.indexOf('function openGuides(', start);
  const navBody = html.slice(start, end);
  assert.ok(navBody.includes("setAttribute('aria-current','page')"));
  assert.ok(navBody.includes("removeAttribute('aria-current')"));
});

check('El selector diario contiene los 84 días y asigna la semana correcta', () => {
  assert.match(html, /for\(let d=1;d<=84;d\+\+\)/);
  assert.match(html, /o\.textContent='Día '\+d\+' · Semana '\+Math\.ceil\(d\/7\)/);
});
check('Al seleccionar un día del calendario se cierra el calendario, se muestra la rutina y se actualiza el día', () => {
  const start = html.indexOf("grid.querySelectorAll('[data-calendar-day]')");
  const end = html.indexOf('function ', start + 20);
  const handler = html.slice(start, end > start ? end : start + 1000);
  assert.ok(handler.includes("box.classList.add('hidden')"));
  assert.ok(handler.includes("routine').classList.remove('hidden')"));
  assert.ok(handler.includes("show(day)"));
  assert.ok(handler.includes("setNav('routine')"));
});
check('La vista Aviso oculta las otras pantallas y marca su navegación activa', () => {
  const start = html.indexOf("else if(v==='notes'){");
  const end = html.indexOf("}", start);
  const handler = html.slice(start, end + 1);
  assert.ok(handler.includes("guideLibrary').classList.add('hidden')"));
  assert.ok(handler.includes("calendarView').classList.add('hidden')"));
  assert.ok(handler.includes("routine').classList.add('hidden')"));
  assert.ok(handler.includes("setNav(v)"));
});
check('La carga inicial abre el día 1 y no un día fuera del programa', () => {
  assert.match(html, /show\(1\);\s*\}\)\(\);/);
});

check('Los identificadores HTML estáticos son únicos', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, 'Se encontraron IDs HTML duplicados');
});
check('Los cinco controles de navegación tienen nombres visibles y valores data-nav únicos', () => {
  const nav = [...html.matchAll(/<button[^>]*data-nav="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
  assert.equal(nav.length, 6);
  assert.equal(new Set(nav.map(match => match[1])).size, 6);
  for (const match of nav) assert.ok(match[2].replace(/<[^>]*>/g, '').trim(), 'Botón de navegación sin nombre visible');
});
check('Los controles de cambio y apertura del día tienen etiquetas visibles', () => {
  for (const [id, label] of [['openDay','Ver'],['prevDay','Anterior'],['nextDay','Siguiente']]) {
    const start = html.indexOf('id="' + id + '"');
    assert.ok(start >= 0, 'No existe el control ' + id);
    const end = html.indexOf('</button>', start);
    assert.ok(end > start, 'No se pudo leer el botón ' + id);
    const button = html.slice(start, end);
    assert.ok(button.replace(/<[^>]*>/g, '').includes(label), 'El control ' + id + ' no tiene texto identificable');
  }
});

check('El selector de día tiene una etiqueta accesible y un control de búsqueda de guías también', () => {
  assert.match(html, /<select[^>]*id="daySelect"[^>]*aria-label="Seleccionar día"/);
  assert.match(html, /<input[^>]*id="guideSearch"[^>]*type="search"[^>]*aria-label="Buscar movimiento"/);
});
check('Los resultados de búsqueda y el detalle de guía tienen regiones identificables', () => {
  assert.ok(html.includes('id="guideList"'));
  assert.match(html, /id="guideDetail"[^>]*aria-live="polite"/);
  assert.match(html, /id="guideStats"[^>]*aria-live="polite"/);
});
check('La biblioteca mantiene un aviso accesible sobre el estado pendiente de las fichas', () => {
  assert.match(html, /id="guideLibraryNotice"[^>]*role="status"/);
  assert.ok(html.includes('Una ficha pendiente no es una instrucción para realizar el ejercicio.'));
});
process.stdout.write(JSON.stringify({ result: 'PASS', auditType: 'static-source-and-inline-js-syntax', checksPassed: checks.length, checks }, null, 2) + '\\n');
