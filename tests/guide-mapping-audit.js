'use strict';
// Auditoría reproducible de correspondencia entre rutinas diarias y catálogo visual.
// Ejecutar desde la raíz del repositorio: node tests/guide-mapping-audit.js
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync('routines-84.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('exercise-guides.js', 'utf8'), context);

const catalog = context.window.MC48_EXERCISE_GUIDES;
const render = context.window.MC48_renderRoutine;
assert.equal(catalog.length, 33, 'El catálogo debe contener 33 fichas.');
const normalize = value => String(value || '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();
const byName = new Map(catalog.map(item => [normalize(item.name), item]));
const aliases = {
  'hombros': 'movilidad suave de hombros',
  'tobillos': 'movilidad suave de tobillos',
  'munecas': 'movilidad suave de munecas',
  'codos': 'movilidad suave de codos',
  'movilidad suave de hombros': 'movilidad suave de hombros'
};
const failures = [];
const seen = new Set();
const usage = new Map(catalog.map(item => [item.id, { id: item.id, name: item.name, category: item.category, routine: 0, warmup: 0, resistance: 0, total: 0 }]));
let movementCards = 0, warmupCards = 0, resistanceCards = 0, recoveryDays = 0;

function plain(html) { return html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim(); }
function resolve(name) {
  const key = normalize(name);
  return byName.get(key) || byName.get(normalize(aliases[key] || key));
}
function check(name, day, section) {
  const item = resolve(name);
  if (!item) failures.push('Día ' + day + ' · ' + section + ': "' + name + '" sin ficha');
  else {
    seen.add(item.id);
    const row = usage.get(item.id);
    row[section === 'rutina' ? 'routine' : section === 'calentamiento' ? 'warmup' : 'resistance']++;
    row.total++;
  }
}

for (let day = 1; day <= 84; day++) {
  const html = render(day);
  const liMatches = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)];
  for (const match of liMatches) {
    const full = plain(match[1]);
    const name = full.split(':')[0].trim();
    check(name, day, 'rutina');
    movementCards++;
  }

  const warm = html.match(/<h3>Calentamiento<\/h3><p>([\s\S]*?)<\/p>/);
  if (warm) {
    const value = plain(warm[1]).replace(/^Calentamiento:\s*/i, '');
    if (/^Recuperación:/i.test(value)) recoveryDays++;
    else {
      for (const part of value.split(';')) {
        const clean = part.trim().replace(/\.$/, '');
        const dose = clean.match(/^(.*?)(\s+\d+(?:\s+por\s+sentido)?(?:\s+ciclos)?)$/i);
        const name = (dose ? dose[1] : clean).trim();
        check(name, day, 'calentamiento');
        warmupCards++;
      }
    }
  }

  const resistance = html.match(/Movimiento alterno de brazos sentado:\s*<strong>(\d+) segundos<\/strong>/);
  if (resistance) {
    check('Movimiento alterno de brazos sentado', day, 'resistencia');
    resistanceCards++;
  }
}

assert.equal(failures.length, 0, failures.join('\n'));
assert.ok(seen.has('elevacion-puntas'), 'Debe aparecer Elevación de puntas.');
assert.ok(seen.has('elevacion-puntas-pies'), 'Debe aparecer Elevación de puntas de pies.');
assert.notEqual(byName.get(normalize('Elevación de puntas')).id,
  byName.get(normalize('Elevación de puntas de pies')).id,
  'Los dos movimientos deben conservar fichas distintas.');

console.log(JSON.stringify({
  result: 'PASS',
  daysAudited: 84,
  catalogEntries: catalog.length,
  distinctCatalogEntriesUsed: seen.size,
  routineMovementOccurrences: movementCards,
  warmupOccurrences: warmupCards,
  resistanceOccurrences: resistanceCards,
  recoveryWarmupDays: recoveryDays,
  unmatched: failures.length,
  usageByGuide: [...usage.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)),
  note: 'Prueba de correspondencia textual; no valida la corrección clínica ni visual de imágenes.'
}, null, 2));
