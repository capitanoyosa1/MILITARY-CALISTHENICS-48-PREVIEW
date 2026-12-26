'use strict';
// Compare all 84 rendered days against the untouched main-branch routine baseline.
// Only the warning banner and the separately rendered programmed-work chart may differ.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
function load(file){
 const context={window:{}};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync(file,'utf8'),context);
 return context.window;
}
function normalized(html){
 return String(html)
  .replace(/<div class="warning">[\s\S]*?<\/div>/,'')
  .replace(/<section class="day-achievement"[\s\S]*?<\/section>/,'')
  .replace(/\s+/g,' ').trim();
}
const baseline=load('tests/fixtures/routines-84-main-baseline.js');
const current=load('routines-84.js');
assert.equal(typeof baseline.MC48_renderRoutine,'function');
assert.equal(typeof current.MC48_renderRoutine,'function');
for(let day=1;day<=84;day++){
 const expected=normalized(baseline.MC48_renderRoutine(day));
 const actual=normalized(current.MC48_renderRoutine(day));
 assert.equal(actual,expected,'Se modificó el contenido, movimiento, dosis, calentamiento o descanso del día '+day+'.');
 const metrics=current.MC48_getDailyMetrics(day);
 assert.equal(metrics.day,day);
 assert.equal(metrics.week,Math.ceil(day/7));
 assert.equal(metrics.stage,Math.ceil(Math.ceil(day/7)/3));
 assert.equal(typeof metrics.mobilityMovements,'number');
 assert.equal(typeof metrics.resistanceSeconds,'number');
 assert.equal(typeof metrics.functionalMovements,'number');
 assert.equal(typeof metrics.muscleExercises,'number');
}
console.log('PASS: los 84 días conservan exactamente movimientos, dosis, calentamientos y descansos del baseline main.');
console.log('PASS: las métricas diarias están disponibles en sus unidades programadas.');
