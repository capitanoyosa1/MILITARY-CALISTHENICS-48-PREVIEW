'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const htmlPath = path.join(__dirname, '..', 'app-premium.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const checks = [];
function check(name, fn) { fn(); checks.push(name); }

check('Existe un script inline no vacío', () => {
  const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)]
    .map(match => match[1]).filter(source => source.trim());
  assert.ok(scripts.length > 0, 'No se encontró JavaScript inline');
  new vm.Script(scripts.at(-1), { filename: 'app-premium.html:inline-script.js' });
});
check('La aprobación exige ruta de imagen y texto alternativo', () => {
  assert.match(html, /typeof item\\.image==='string'&&item\\.image\\.trim\\(\\)/);
  assert.match(html, /typeof item\\.imageAlt==='string'&&item\\.imageAlt\\.trim\\(\\)/);
});
check('La aprobación exige estado de ficha y revisión clínica aprobados', () => {
  assert.match(html, /item\\.status==='Aprobada'/);
  assert.match(html, /item\\.clinicalReview\\.status==='Aprobada'/);
});
check('La aprobación exige revisor y fecha de revisión', () => {
  assert.match(html, /item\\.clinicalReview\\.reviewer\\.trim\\(\\)/);
  assert.match(html, /item\\.clinicalReview\\.reviewDate\\.trim\\(\\)/);
});
check('Las tarjetas usan la condición central de aprobación', () => {
  assert.match(html, /const approved=isGuideApproved\\(item\\)/);
});
check('El detalle de ficha usa la condición central de aprobación', () => {
  assert.match(html, /const approved=isGuideApproved\\(item\\)/g);
  assert.match(html, /function showGuide\\(id\\)/);
});
check('La biblioteca y sus etiquetas dependen de la aprobación real', () => {
  assert.match(html, /all\\.filter\\(isGuideApproved\\)/);
  assert.match(html, /isGuideApproved\\(x\\)\\?'Guía visual aprobada':'Ficha pendiente de aprobación'/);
});
check('La cobertura diaria cuenta únicamente fichas aprobadas', () => {
  assert.match(html, /approvedCount=dayCards\\.filter\\(card=>[\\s\\S]*?isGuideApproved\\(item\\)/);
});
check('Los nombres se resuelven por coincidencia exacta normalizada', () => {
  assert.match(html, /catalog\\.find\\(x=>normalizeMovementName\\(x\\.name\\)===normalizedLabel\\)/);
});
check('No queda alias cruzado entre los dos movimientos de elevación de puntas', () => {
  assert.doesNotMatch(html, /const aliases\\s*=/);
});
check('La dosis diaria se presenta separada del nombre y de la imagen', () => {
  assert.match(html, /Cantidad de hoy:/);
});
check('Las fichas pendientes no se presentan como instrucciones para ejercitarse', () => {
  assert.match(html, /No usar como instrucción de ejercicio/);
  assert.match(html, /No realices un movimiento basándote solo en una ficha pendiente/);
});

process.stdout.write(JSON.stringify({ result: 'PASS', auditType: 'static-source-and-inline-js-syntax', checksPassed: checks.length, checks }, null, 2) + '\\n');
