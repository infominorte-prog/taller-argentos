// Expresión que se ejecuta dentro de la página del escáner
module.exports = `(async function(){var $=function(s){return document.querySelector(s)};var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var log=[];var errs=[];window.addEventListener('error',function(e){errs.push(e.message)});
 try{
  log.push('navegador: '+(navigator.userAgent.match(/(Edg|Chrome)\\/[0-9.]+/)||[''])[0]);
  try{localStorage.clear()}catch(e){}
  var inp=$('#cod');function scan(c){inp.focus();inp.value=c;inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}
  var cods=['3017620422003','7622300489434','7790895000782','7790070411716','0885909950805','1234567890128'];
  cods.forEach(scan);scan('3017620422003');
  for(var i=0;i<60;i++){await W(1000);if(window.__esc.lista().every(function(x){return x.fuente!=='Buscando…'}))break}
  window.__esc.lista().slice().reverse().forEach(function(x){log.push('  '+x.barras+' -> '+(x.descripcion||'(sin descripción)')+' ['+x.fuente+'] cantidad '+x.cantidad)});
  var tr=document.querySelector('#tabla tbody tr');var d=tr.querySelector('input[data-f=descripcion]');if(!d.value){d.value='Escrito a mano';d.dispatchEvent(new Event('input',{bubbles:true}))}
  var c=tr.querySelector('input[data-f=costo]');c.value='1000';c.dispatchEvent(new Event('input',{bubbles:true}));await W(600);
  var ex=window.__esc.filasExport();log.push('CSV encabezados: '+ex.h.join(','));log.push('CSV filas: '+ex.datos.length);
  if(!window.XLSX)await new Promise(function(r){var s=document.createElement('script');s.src='lib/xlsx.mini.min.js';s.onload=r;s.onerror=r;document.head.appendChild(s)});
  try{var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([ex.h].concat(ex.datos)),'A');var out=XLSX.write(wb,{bookType:'xlsx',type:'array'});log.push('planilla Excel: '+(out.byteLength||out.length)+' bytes')}catch(e){log.push('planilla Excel: FALLÓ '+e.message)}
  log.push('service worker: '+(navigator.serviceWorker&&navigator.serviceWorker.controller?'activo':'(se activa en la segunda visita)'));
 }catch(e){log.push('ERROR EN LA PRUEBA: '+e.message)}
 log.push('errores de JavaScript: '+(errs.length?errs.join(' / '):'ninguno'));return log.join('\\n')})()`;
