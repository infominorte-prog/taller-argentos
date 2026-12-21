const WebSocket = require('ws'); const http = require('http'); const fs = require('fs');
const EXPR = require(process.argv[4] || './prueba-escaner-expr.js'); const FILTRO = process.argv[3] || 'escaner';
const get = u => new Promise((r, j) => http.get(u, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => r(d)) }).on('error', j));
(async () => {
  let pg;
  for (let i = 0; i < 25 && !pg; i++) { try { pg = JSON.parse(await get('http://127.0.0.1:9222/json')).find(p => p.url.includes(FILTRO)) } catch (e) {} if (!pg) await new Promise(r => setTimeout(r, 3000)) }
  if (!pg) { console.log('PRUEBA: no se encontró la página'); process.exit(0) }
  const ws = new WebSocket(pg.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.on('message', m => { const d = JSON.parse(m); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] } });
  await new Promise(r => ws.on('open', r));
  const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })) });
  const r = await send('Runtime.evaluate', { expression: EXPR, awaitPromise: true, returnByValue: true });
  console.log('PRUEBA ('+FILTRO+'):\n' + (r.result && r.result.result ? r.result.result.value : JSON.stringify(r).slice(0, 500)));
  const sc = await send('Page.captureScreenshot', { format: 'png' });
  if (sc.result && sc.result.data) fs.writeFileSync(process.argv[2], Buffer.from(sc.result.data, 'base64'));
  process.exit(0);
})();
