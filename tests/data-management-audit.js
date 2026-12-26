'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('data-management.js','utf8');
function makeStore(seed={}){
 const values=new Map(Object.entries(seed));
 return {get length(){return values.size},key(i){return [...values.keys()][i]??null},getItem(k){return values.has(k)?values.get(k):null},setItem(k,v){values.set(k,String(v))},values};
}
function load(store){
 const window={};vm.runInNewContext(source,{window,localStorage:store,Date,Blob:function(){},document:{},setTimeout(){}});
 return window.MC48Data;
}
{
 const store=makeStore({'mc48-profile-v2':'{"weight":87}','mc48-weekly-v2':'[]','other':'skip'});
 const api=load(store),snap=api.snapshot();
 assert.equal(snap.format,'MC48_BACKUP');
 assert.equal(snap.keys,2);
 assert.equal(snap.data['mc48-profile-v2'],'{"weight":87}');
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
console.log('PASS: snapshot, restore-missing-only, conflict preservation, full validation before writes.');
