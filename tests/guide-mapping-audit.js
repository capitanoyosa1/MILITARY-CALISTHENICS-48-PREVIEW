'use strict';
// Auditoría de correspondencia y cobertura entre rutinas diarias y catálogo visual.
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
assert.equal(typeof render, 'function', 'Debe existir el renderizador de rutinas.');
const normalize = value => String(value || '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();

const ids = catalog.map(item => item.id);
const names = catalog.map(item => normalize(item.name));
assert.equal(new Set(ids).size, ids.length, 'Hay IDs duplicados en el catálogo.');
assert.equal(new Set(names).size, names.length, 'Hay nombres normalizados duplicados en el catálogo.');
assert.ok(catalog.every(item => item.id && item.name && item.category),
  'Todas las fichas deben tener ID, nombre y categoría.');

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
const usage = new Map(catalog.map(item => [item.id, {
  id: item.id, name: item.name, category: item.category,
  routine: 0, warmup: 0, resistance: 0, total: 0
}]));
const daily = [];
let movementCards = 0, warmupCards = 0, resistanceCards = 0, recoveryDays = 0;

function plain(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
}
function resolve(name) {
  const key = normalize(name);
  return byName.get(key) || byName.get(normalize(aliases[key] || key));
}
function check(name, day, section) {
  const item = resolve(name);
  if (!item) {
    failures.push('Día ' + day + ' · ' + section + ': "' + name + '" sin ficha');
    return null;
  }
  seen.add(item.id);
  const row = usage.get(item.id);
  row[section === 'rutina' ? 'routine' : section === 'calentamiento' ? 'warmup' : 'resistance']++;
  row.total++;
  return item;
}

for (let day = 1; day <= 84; day++) {
  const html = render(day);
  const before = [...usage.values()].reduce((sum, row) => sum + row.total, 0);
  let dayRoutine = 0, dayWarmup = 0, dayResistance = 0;
  const liMatches = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)];
  for (const match of liMatches) {
    const full = plain(match[1]);
    const name = full.split(':')[0].trim();
    check(name, day, 'rutina');
    movementCards++;
    dayRoutine++;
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
        dayWarmup++;
      }
    }
  }

  const resistance = html.match(/Movimiento alterno de brazos sentado:\s*<strong>(\d+) segundos<\/strong>/);
  if (resistance) {
    check('Movimiento alterno de brazos sentado', day, 'resistencia');
    resistanceCards++;
    dayResistance++;
  }
  const after = [...usage.values()].reduce((sum, row) => sum + row.total, 0);
  daily.push({
    day, routine: dayRoutine, warmup: dayWarmup, resistance: dayResistance,
    total: after - before
  });
}

assert.equal(failures.length, 0, failures.join('\n'));
assert.equal(seen.size, catalog.length,
  'Hay fichas del catálogo que no aparecen en ninguna jornada: ' +
  catalog.filter(item => !seen.has(item.id)).map(item => item.name).join(', '));
assert.equal(usage.size, catalog.length, 'Cada ficha debe tener un registro de uso.');
assert.equal(daily.length, 84, 'Deben auditarse exactamente 84 jornadas.');
assert.equal(daily.reduce((sum, row) => sum + row.total, 0),
  movementCards + warmupCards + resistanceCards,
  'El total diario no coincide con el total de apariciones.');
assert.equal(daily.filter(row => row.total === 0).length, recoveryDays,
  'Los días sin movimientos catalogados deben coincidir con los días de recuperación.');
assert.ok(seen.has('elevacion-puntas'), 'Debe aparecer Elevación de puntas.');
assert.ok(seen.has('elevacion-puntas-pies'), 'Debe aparecer Elevación de puntas de pies.');
assert.notEqual(byName.get(normalize('Elevación de puntas')).id,
  byName.get(normalize('Elevación de puntas de pies')).id,
  'Los dos movimientos deben conservar fichas distintas.');

console.log(JSON.stringify({
  result: 'PASS',
  auditType: '84-day-catalog-identity-and-occurrence-coverage',
  daysAudited: daily.length,
  catalogEntries: catalog.length,
  uniqueIds: new Set(ids).size,
  uniqueNormalizedNames: new Set(names).size,
  distinctCatalogEntriesUsed: seen.size,
  unusedCatalogEntries: catalog.filter(item => !seen.has(item.id)).map(item => item.name),
  routineMovementOccurrences: movementCards,
  warmupOccurrences: warmupCards,
  resistanceOccurrences: resistanceCards,
  totalOccurrences: movementCards + warmupCards + resistanceCards,
  recoveryWarmupDays: recoveryDays,
  daysWithoutCataloguedMovements: daily.filter(row => row.total === 0).length,
  unmatched: failures.length,
  dailyCoverage: daily,
  usageByGuide: [...usage.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)),
  note: 'Auditoría textual de identidad y frecuencia; no valida ejecución clínica ni exactitud visual de imágenes.'
}, null, 2));
