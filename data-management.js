(function(global){
'use strict';
const VERSION=1;
const ARRAY_KEYS=new Set(['mc48-progress','mc48-weekly-v2']);
const OBJECT_KEYS=new Set(['mc48-profile-v2','mc48-profile-v3','mc48-daily-check-v1','mc48-week-notes-v1','mc48-medical-v1','mc48-approved-moves-v1']);
function keys(){
 const found=[];
 try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith('mc48-'))found.push(key)}}catch(error){throw new Error('No se pudo enumerar el almacenamiento local: '+error.message)}
 return [...new Set(found)].sort();
}
function snapshot(){
 const data={};
 for(const key of keys()){
  let value;try{value=localStorage.getItem(key)}catch(error){throw new Error('No se pudo leer '+key+'. La copia no se creó.')}
  if(typeof value!=='string')throw new Error('No se pudo leer '+key+'. La copia no se creó.');
  data[key]=value;
 }
 return {format:'MC48_BACKUP',version:VERSION,createdAt:new Date().toISOString(),keys:Object.keys(data).length,data};
}
function download(){
 const payload=snapshot(),blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='MC48-backup-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 return {keys:payload.keys,missing:[]};
}
function validate(payload){
 if(!payload||payload.format!=='MC48_BACKUP'||payload.version!==VERSION||!payload.data||typeof payload.data!=='object'||Array.isArray(payload.data))throw new Error('El archivo no es una copia MC48 compatible.');
 const entries=Object.entries(payload.data);
 if(!entries.length)throw new Error('La copia no contiene registros.');
 if(entries.length>500)throw new Error('La copia contiene demasiadas claves.');
 for(const [key,value] of entries){
  if(!key.startsWith('mc48-')||typeof value!=='string'||value.length>5000000)throw new Error('La copia contiene una clave o un valor no válido.');
  try{JSON.parse(value)}catch(e){throw new Error('El registro '+key+' no contiene JSON válido. No se restauró ningún dato.')}
 }
 return entries;
}
function plainObject(value){return !!value&&typeof value==='object'&&!Array.isArray(value)}
function fillMissing(current,incoming){
 const result={...current};
 for(const [key,value] of Object.entries(incoming)){
  if(!Object.prototype.hasOwnProperty.call(result,key)||result[key]===null||result[key]==='')result[key]=value;
  else if(plainObject(result[key])&&plainObject(value)){
   const nested={...result[key]};
   for(const [nestedKey,nestedValue] of Object.entries(value))if(!Object.prototype.hasOwnProperty.call(nested,nestedKey)||nested[nestedKey]===null||nested[nestedKey]==='')nested[nestedKey]=nestedValue;
   result[key]=nested;
  }
 }
 return result;
}
function mergeValue(key,currentText,incomingText){
 const current=JSON.parse(currentText),incoming=JSON.parse(incomingText);
 if(key==='mc48-food-extra-v1'){
  const normalize=value=>{if(Array.isArray(value)){if(value.some(x=>!plainObject(x)||typeof x.date!=='string'))throw new Error('El registro de alimentos extra contiene elementos inválidos.');return value}if(plainObject(value)){const rows=[];for(const [date,items] of Object.entries(value)){if(!Array.isArray(items)||items.some(x=>!plainObject(x)))throw new Error('El registro de alimentos extra contiene una fecha inválida.');for(const item of items)rows.push({...item,date:item.date||date})}return rows}throw new Error('El registro de alimentos extra no tiene un formato compatible.')};
  const currentRows=normalize(current),incomingRows=normalize(incoming),signature=x=>JSON.stringify(Object.keys(x).sort().reduce((out,key)=>(out[key]=x[key],out),{})),counts=new Map(),incomingCounts=new Map(),result=currentRows.slice();
  currentRows.forEach(x=>counts.set(signature(x),(counts.get(signature(x))||0)+1));
  for(const item of incomingRows){const sig=signature(item),n=(incomingCounts.get(sig)||0)+1;incomingCounts.set(sig,n);if(n>(counts.get(sig)||0))result.push(item)}
  return JSON.stringify(result);
 }
 if(key==='mc48-workday-v1'){
  const normalize=value=>{if(Array.isArray(value)){if(value.some(x=>!plainObject(x)||typeof x.date!=='string'))throw new Error('El historial laboral contiene registros inválidos.');return value}if(plainObject(value))return Object.entries(value).map(([date,r])=>{if(!plainObject(r))throw new Error('El historial laboral contiene registros inválidos.');return {...r,date:r.date||date}});throw new Error('El historial laboral no tiene un formato compatible.')};
  const currentRows=normalize(current),incomingRows=normalize(incoming),map=new Map();
  for(const record of currentRows)map.set(record.date,record);
  for(const record of incomingRows){const existing=map.get(record.date);map.set(record.date,existing?fillMissing(existing,record):record)}
  return JSON.stringify([...map.values()].sort((a,b)=>a.date.localeCompare(b.date)));
 }
 if(ARRAY_KEYS.has(key)){
  if(!Array.isArray(current)||!Array.isArray(incoming))throw new Error('El historial '+key+' no contiene listas válidas.');
  const map=new Map();
  for(const record of current){if(!plainObject(record)||typeof record.date!=='string')throw new Error('El historial actual '+key+' contiene un registro inválido.');map.set(record.date,record)}
  for(const record of incoming){
   if(!plainObject(record)||typeof record.date!=='string')throw new Error('La copia '+key+' contiene un registro inválido.');
   const existing=map.get(record.date);
   map.set(record.date,existing?fillMissing(existing,record):record);
  }
  return JSON.stringify([...map.values()].sort((a,b)=>a.date.localeCompare(b.date)));
 }
 if(OBJECT_KEYS.has(key)){
  if(!plainObject(current)||!plainObject(incoming))throw new Error('El registro '+key+' no contiene objetos válidos.');
  return JSON.stringify(fillMissing(current,incoming));
 }
 return null;
}
function restoreText(textValue){
 let payload;try{payload=JSON.parse(textValue)}catch(e){throw new Error('El archivo no contiene JSON válido.')}
 const entries=validate(payload),added=[],merged=[],skipped=[],planned=[];
 for(const [key,value] of entries){
  const current=localStorage.getItem(key);
  if(current===null){planned.push({key,value,old:null});added.push(key);continue}
  const combined=mergeValue(key,current,value);
  if(combined!==null&&combined!==current){planned.push({key,value:combined,old:current});merged.push(key)}
  else skipped.push(key);
 }
 const written=[];
 try{
  for(const item of planned){
   localStorage.setItem(item.key,item.value);
   written.push(item);
   if(localStorage.getItem(item.key)!==item.value)throw new Error('No se pudo verificar '+item.key+'.');
  }
 }catch(error){
  let rollbackFailed=false;
  for(const item of written.reverse()){try{if(item.old===null)localStorage.removeItem(item.key);else localStorage.setItem(item.key,item.old)}catch(rollbackError){rollbackFailed=true}}
  throw new Error(rollbackFailed?'Falló la restauración y no se pudo confirmar la reversión completa. Conserva el archivo de respaldo original.':'Falló el almacenamiento. Se revirtieron los cambios realizados: '+error.message);
 }
 return {added,merged,skipped,sourceCreatedAt:payload.createdAt||null};
}
global.MC48Data={version:VERSION,keys,snapshot,download,restoreText};
})(window);
