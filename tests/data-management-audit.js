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
 assert.equal(snap.data['mc48-profile-v2'],'{"weight":87}');\n assert.ok(snap.data['mc48-food-extra-v1']);\n assert.ok(snap.data['mc48-daily-check-v1']);\n assert.ok(snap.data['mc48-medical-v1']);\n assert.ok(snap.data['mc48-workday-v1']);\n assert.ok(snap.data['mc48-week-notes-v1']);\n assert.ok(snap.data['mc48-approved-moves-v1']);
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
console.log('PASS: snapshot-all-MC48-keys, restore-missing-only, conflict preservation, full validation and rollback.');
