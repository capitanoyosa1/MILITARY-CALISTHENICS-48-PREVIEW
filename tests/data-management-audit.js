'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('data-management.js','utf8');
function makeStore(seed={}){
 const values=new Map(Object.entries(seed));
 return {get length(){return values.size},key(i){return [...values.keys()][i]??null},getItem(k){return values.has(k)?values.get(k):null},setItem(k,v){if(this.failKey===k)throw new Error('quota');values.set(k,String(v))},removeItem(k){values.delete(k)},failKey:null,values};
}
function load(store){
 const window={};vm.runInNewContext(source,{window,localStorage:store,Date,Blob:function(){},document:{},setTimeout(){}});
 return window.MC48Data;
}
{
 const store=makeStore({'mc48-profile-v2':'{"weight":87}','mc48-weekly-v2':'[]','mc48-food-extra-v1':'[]','mc48-daily-check-v1':'{}','mc48-medical-v1':'{}','mc48-workday-v1':'[]','mc48-week-notes-v1':'{}','mc48-approved-moves-v1':'{}','other':'skip'});
 const api=load(store),snap=api.snapshot();
 assert.equal(snap.format,'MC48_BACKUP');
 assert.equal(snap.keys,8);
 assert.equal(snap.data['mc48-profile-v2'],'{"weight":87}');
 assert.ok(snap.data['mc48-food-extra-v1']);
 assert.ok(snap.data['mc48-daily-check-v1']);
 assert.ok(snap.data['mc48-medical-v1']);
 assert.ok(snap.data['mc48-workday-v1']);
 assert.ok(snap.data['mc48-week-notes-v1']);
 assert.ok(snap.data['mc48-approved-moves-v1']);
}
{
 const backup={format:'MC48_BACKUP',version:1,data:{'mc48-profile-v2':'{"weight":87}','mc48-weekly-v2':'[]'}};
 const store=makeStore({'mc48-profile-v2':'{"weight":90}'});
 const result=load(store).restoreText(JSON.stringify(backup));
 assert.equal(Array.from(result.added).join(','),'mc48-weekly-v2');
 assert.equal(Array.from(result.skipped).join(','),'mc48-profile-v2');
 assert.equal(store.getItem('mc48-profile-v2'),'{"weight":90}');
 assert.equal(store.getItem('mc48-weekly-v2'),'[]');
}
{
 const store=makeStore();
 const backup={format:'MC48_BACKUP',version:1,data:{'mc48-profile-v2':'{"weight":87}','mc48-weekly-v2':'not-json'}};
 assert.throws(()=>load(store).restoreText(JSON.stringify(backup)),/JSON válido/);
 assert.equal(store.length,0,'No debe haber escrituras parciales si una entrada es inválida');
}

{
 const store=makeStore();store.failKey='mc48-weekly-v2';
 const backup={format:'MC48_BACKUP',version:1,data:{'mc48-profile-v2':'{"weight":87}','mc48-weekly-v2':'[]'}};
 assert.throws(()=>load(store).restoreText(JSON.stringify(backup)),/Se revirtieron/);
 assert.equal(store.length,0,'Si falla el almacenamiento, las claves añadidas deben revertirse');
}

{
 const store=makeStore({
  'mc48-profile-v3':'{"weight":87,"height":167}',
  'mc48-daily-check-v1':'{"2026-12-25":{"sleep":"6"}}',
  'mc48-progress':'[{"date":"2026-12-25","weight":87}]',
  'mc48-food-extra-v1':'{"2026-12-25":[{"name":"cafe","kcal":"10"}]}',
  'mc48-workday-v1':'{"2026-12-25":{"date":"2026-12-25","sitting":"8"}}'
 });
 const incoming={
  format:'MC48_BACKUP',version:1,
  data:{
   'mc48-profile-v3':'{"weight":85,"waist":107}',
   'mc48-daily-check-v1':'{"2026-12-25":{"water":"4"},"2026-12-26":{"sleep":"7"}}',
   'mc48-progress':'[{"date":"2026-12-25","weight":86,"waist":107},{"date":"2026-12-26","weight":86}]',
   'mc48-food-extra-v1':'[{"date":"2026-12-25","name":"cafe","kcal":"10"},{"date":"2026-12-26","name":"te","kcal":"5"}]',
   'mc48-workday-v1':'[{"date":"2026-12-25","sitting":"7","pain":"2"},{"date":"2026-12-26","sitting":"9"}]'
  }
 };
 const result=load(store).restoreText(JSON.stringify(incoming));
 assert.equal(result.merged.length,5);
 const profile=JSON.parse(store.getItem('mc48-profile-v3'));
 assert.equal(profile.weight,87,'El perfil existente no debe sobrescribirse.');
 assert.equal(profile.waist,107,'Se deben añadir campos faltantes.');
 const daily=JSON.parse(store.getItem('mc48-daily-check-v1'));
 assert.deepEqual(JSON.parse(JSON.stringify(daily['2026-12-25'])),{sleep:'6',water:'4'});
 assert.equal(daily['2026-12-26'].sleep,'7');
 const progress=JSON.parse(store.getItem('mc48-progress'));
 assert.equal(progress.length,2);
 assert.equal(progress[0].weight,87);
 assert.equal(progress[0].waist,107);
 const food=JSON.parse(store.getItem('mc48-food-extra-v1'));
 assert.equal(food.length,2,'El extra legacy no debe duplicarse al restaurar.');
 assert.ok(food.some(x=>x.date==='2026-12-26'&&x.name==='te'));
 const work=JSON.parse(store.getItem('mc48-workday-v1'));
 assert.equal(work.length,2);
 assert.equal(work.find(x=>x.date==='2026-12-25').sitting,'8');
 assert.equal(work.find(x=>x.date==='2026-12-25').pain,'2');
}
console.log('PASS: snapshot-all-MC48-keys, restore-missing-only, conflict preservation, legacy/current merges, full validation and rollback.');
