// Prueba la app dentro del Chrome del emulador por el protocolo de depuración
const WebSocket = require('ws');
const http = require('http');
const get = u => new Promise((r, j) => http.get(u, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => r(d)) }).on('error', j));
(async () => {
  let pages;
  for (let i = 0; i < 20; i++) { try { pages = JSON.parse(await get('http://127.0.0.1:9222/json')); if (pages.find(p => p.url.includes('taller-argentos'))) break } catch (e) {} await new Promise(r => setTimeout(r, 3000)) }
  const pg = (pages || []).find(p => p.url.includes('taller-argentos'));
  if (!pg) { console.log('PRUEBA: no se encontró la página para depurar'); process.exit(0) }
  const ws = new WebSocket(pg.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.on('message', m => { const d = JSON.parse(m); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] } });
  await new Promise(r => ws.on('open', r));
  const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })) });
  const expr = `(async function(){var $=function(s){return document.querySelector(s)};var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var log=[];var errs=[];window.addEventListener('error',function(e){errs.push(e.message)});
   try{
    log.push('navegador: '+navigator.userAgent.match(/Chrome\\/[0-9.]+/));
    document.querySelector('[data-tab=stock]').click();$('#sNuevo').click();await W(300);$('#i-desc').value='Filtro de aceite de prueba';$('#i-costo').value='6000';$('#i-precio').value='8500';$('#i-cant').value='10';$('#i-save').click();await W(1500);
    log.push('stock: '+$('#sKpis').textContent.slice(0,60));
    $('#bEjemplo').click();await W(300);
    for(const ch of '000001'){document.body.dispatchEvent(new KeyboardEvent('keydown',{key:ch,bubbles:true}))}document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await W(500);
    log.push('lector: repuestos en la orden '+document.querySelectorAll('#tRep tbody tr').length+' ('+[].map.call(document.querySelectorAll('#tRep input[data-f=desc]'),function(x){return x.value}).join(', ')+')');
    $('#pMonto').value='50000';$('#pAdd').click();
    $('#bGuardar').click();for(var i=0;i<40&&!/guardada/.test($('#aviso').textContent);i++)await W(300);
    log.push('guardar: '+$('#aviso').textContent.slice(0,40));
    document.querySelector('[data-tab=stock]').click();await W(300);log.push('stock descontado: '+$('#sKpis').textContent.slice(0,60));
    $('#sBus').value='filt* -bujia';$('#sBus').dispatchEvent(new Event('input',{bubbles:true}));log.push('busqueda comodines: '+document.querySelectorAll('#tStock tbody tr').length+' resultado');
    document.querySelector('[data-tab=ot]').click();$('#bEnv').click();for(var i=0;i<40&&!/Descargar el PDF|No se pudo/.test($('#e-zona').textContent);i++)await W(300);log.push('PDF: '+($('#e-zona').textContent.indexOf('Descargar el PDF')>=0?'se armó bien':'FALLÓ '+$('#e-zona').textContent.slice(0,80)));
    $('#modal').click();
    document.querySelector('[data-tab=veh]').click();await W(300);document.querySelector('[data-qrv]').click();for(var i=0;i<40&&!$('#q-prev svg');i++)await W(300);var a=[].slice.call(document.querySelectorAll('#mBox a')).filter(function(x){return x.href.indexOf('ficha')>=0})[0];log.push('QR del auto: '+(a?'largo '+a.href.length:'FALLÓ'));window.__ficha=a?a.href:'';
    if(a){var f=await fetch('ficha.html');log.push('ficha disponible: '+f.ok)}
    document.querySelector('[data-tab=alertas]').click();await W(300);log.push('recordatorios: '+$('#aFiltros').textContent);
    document.querySelector('[data-tab=inicio]').click();await W(300);log.push('inicio: '+$('#iKpis').textContent.slice(0,90));
   }catch(e){log.push('ERROR EN LA PRUEBA: '+e.message)}
   log.push('errores de JavaScript: '+(errs.length?errs.join(' / '):'ninguno'));return log.join('\\n')})()`;
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  console.log('PRUEBA DE USO:\n' + (r.result && r.result.result ? r.result.result.value : JSON.stringify(r)));
  if (pg.url) { /* captura final */ }
  const fu = await send('Runtime.evaluate', { expression: 'window.__ficha', returnByValue: true });
  const furl = fu.result && fu.result.result && fu.result.result.value;
  if (furl) {
    const local = furl.replace('https://infominorte-prog.github.io/taller-argentos/', pg.url.split('?')[0].replace(/[^/]*$/, ''));
    await send('Page.navigate', { url: local });
    await new Promise(r => setTimeout(r, 6000));
    const t = await send('Runtime.evaluate', { expression: 'document.body.innerText', returnByValue: true });
    const tx = (t.result && t.result.result && t.result.result.value) || '';
    console.log('página del cliente: ' + (tx.indexOf('PRÓXIMO SERVICE') >= 0 && tx.indexOf('Historial de servicios') >= 0 ? 'se ve bien' : 'FALLÓ: ' + tx.slice(0, 120)));
  }
  const sc = await send('Page.captureScreenshot', { format: 'png' });
  if (sc.result && sc.result.data) require('fs').writeFileSync(process.argv[2] || 'uso.png', Buffer.from(sc.result.data, 'base64'));
  ws.close(); process.exit(0);
})();
