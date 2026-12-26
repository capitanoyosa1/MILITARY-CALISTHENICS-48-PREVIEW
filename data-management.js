(function(global){
'use strict';
const VERSION=1;
const KNOWN_KEYS=[
'mc48-profile-v2','mc48-profile-v3','mc48-weekly-v2','mc48-progress',
'mc48-food-extra-v1','mc48-daily-check-v1','mc48-approved-moves-v1'
];
function keys(){
 const found=new Set(KNOWN_KEYS);
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('mc48-'))found.add(k)}}catch(e){}
 return [...found].sort();
}
function snapshot(){
 const data={},missing=[];
 for(const key of keys()){
  try{const value=localStorage.getItem(key);if(value!==null)data[key]=value;else missing.push(key)}catch(e){missing.push(key)}
 }
 return {format:'MC48_BACKUP',version:VERSION,createdAt:new Date().toISOString(),keys:Object.keys(data).length,data,missing};
}
function download(){
 const payload=snapshot(),blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='MC48-backup-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 return {keys:payload.keys,missing:payload.missing.length};
}
function validate(payload){
 if(!payload||payload.format!=='MC48_BACKUP'||payload.version!==VERSION||!payload.data||typeof payload.data!=='object'||Array.isArray(payload.data))throw new Error('El archivo no es una copia MC48 compatible.');
 const entries=Object.entries(payload.data);
 if(!entries.length)throw new Error('La copia no contiene registros.');
 for(const [key,value] of entries){
  if(!key.startsWith('mc48-')||typeof value!=='string'||value.length>5000000)throw new Error('La copia contiene una clave o un valor no válido.');
  try{JSON.parse(value)}catch(e){throw new Error('El registro '+key+' no contiene JSON válido. No se restauró ningún dato.')}
 }
 return entries;
}
function restoreText(textValue){
 let payload;try{payload=JSON.parse(textValue)}catch(e){throw new Error('El archivo no contiene JSON válido.')}
 const entries=validate(payload),added=[],skipped=[];
 // Two-phase validation above ensures malformed backups cannot partially write.
 try{
  for(const [key,value] of entries){
   if(localStorage.getItem(key)===null){localStorage.setItem(key,value);added.push(key)}
   else skipped.push(key);
  }
 }catch(error){
  for(const key of added){try{localStorage.removeItem(key)}catch(rollbackError){}}
  throw new Error('Falló el almacenamiento. Se revirtieron las claves añadidas: '+error.message);
 }
 return {added,skipped,sourceCreatedAt:payload.createdAt||null};
}
global.MC48Data={
 version:VERSION,
 keys,
 snapshot,
 download,
 restoreText
};
})(window);
