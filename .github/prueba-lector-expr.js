module.exports = `(async function(){var $=function(s){return document.querySelector(s)};var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var log=[];var errs=[];window.addEventListener('error',function(e){errs.push(e.message)});
 try{
  log.push('navegador: '+(navigator.userAgent.match(/(Edg|Chrome)\\/[0-9.]+/)||[''])[0]);
  for(var i=0;i<30&&!window.__asis;i++)await W(500);
  document.querySelector('[data-tab=stock]').click();await W(400);$('#sLector').click();await W(400);
  var inp=$('#r-cod');function scan(c){inp.value=c;inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))}
  ['7790895000782','3017620422003','7790895000782','0885909950805'].forEach(function(c){scan(c)});
  for(var k=0;k<60;k++){await W(1000);if(!document.querySelector('#r-tab input[placeholder="Buscando en internet…"]'))break}
  log.push('estado: '+$('#r-est').textContent);
  [].forEach.call(document.querySelectorAll('#r-tab tbody tr'),function(r){log.push('  '+r.innerText.replace(/\\s+/g,' ')+' | '+r.querySelector('input[data-r=descripcion]').value)});
  var d=document.querySelector('#r-tab input[data-r=descripcion][value=""]');if(d){d.value='Lampara H4 12V 60/55W';d.dispatchEvent(new Event('change',{bubbles:true}))}
  var c=document.querySelector('#r-tab input[data-r=costo]');c.value='5000';c.dispatchEvent(new Event('change',{bubbles:true}));await W(800);
  document.querySelector('#mBox [data-cerrar]').click();await W(300);
  log.push('stock: '+$('#sKpis').innerText.replace(/\\s+/g,' '));
  $('#sAsis').click();await W(400);log.push('Asistente: '+$('#a-res').textContent);
  var it=Array.from(document.querySelectorAll('#tStock tr')).length;
  var r=window.__asis.filasAsistente(window.__asis.stock(),'21','Minorista');
  var g=await window.__asis.buscarConGemini('7790895000782','AIzaSyClaveInventadaParaPrueba0000000000');log.push('Gemini con clave inventada: '+(g?'respondió datos (no debería)':window.__asis.err()));
  log.push('archivo para Asistente:\\n'+window.__asis.csvAsistente(r.h,r.datos));
 }catch(e){log.push('ERROR EN LA PRUEBA: '+e.message)}
 log.push('errores de JavaScript: '+(errs.length?errs.join(' / '):'ninguno'));return log.join('\\n')})()`;
