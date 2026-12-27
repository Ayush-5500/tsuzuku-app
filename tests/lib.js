// Drives the real APK on the virtual phone "tztest" (port 5610, or PORT=...), never on a real phone.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const ADB = process.env.USERPROFILE + '/Android/Sdk/platform-tools/adb.exe', PORT = process.env.PORT || '5610', PKG = 'app.tsuzuku', APK = path.join(__dirname, `../dist/Tsuzuku_v${process.env.VER || '5.2'}.apk`);
const wait = ms => new Promise(r => setTimeout(r, ms)), adb = (...a) => execFileSync(ADB, ['-s', 'emulator-' + PORT, ...a], { maxBuffer: 1e8 }), sh = c => { try { return adb('shell', c).toString().trim(); } catch (e) { return String(e.stdout || '').trim(); } };
let ws, seq = 0; const waiting = {};
const send = (method, params) => new Promise((ok, no) => { waiting[++seq] = m => m.error ? no(Error(m.error.message)) : ok(m.result); ws.send(JSON.stringify({ id: seq, method, params })); });
const js = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
async function connect() {
  for (let i = 0; i < 40; i++) try {
    adb('forward', 'tcp:' + (+PORT + 3751), 'localabstract:webview_devtools_remote_' + sh('pidof ' + PKG).split(' ')[0]);
    const t = (await (await fetch(`http://127.0.0.1:${+PORT + 3751}/json`)).json()).find(x => x.type === 'page');
    ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
    ws.onclose = () => Object.values(waiting).forEach(w => w({ error: { message: 'closed' } })); ws.onmessage = m => { m = JSON.parse(m.data); waiting[m.id]?.(m); }; await js('DB.v'); return;
  } catch { await wait(400); }
  throw Error('the page did not open: ' + sh('logcat -d -t 60 chromium:* AndroidRuntime:E Tsuzuku:* *:S'));
}
const open = async () => { const r = sh(`am start -W -n ${PKG}/.MainActivity`); await connect(); await js(`document.querySelector('#intro')?.remove();0`); await wait(700); return (r.match(/TotalTime: (\d+)/) || [])[1]; }, stop = () => { ws?.close(); sh('am force-stop ' + PKG); };
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const tapAt = async (x, y) => { await touch('touchStart', [[x, y]]); await wait(50); await touch('touchEnd', []); await wait(450); };
const tap = async (sel, n = 0) => { const at = () => js(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${n}];if(!e)throw Error('missing '+${JSON.stringify(sel)});const f=e.closest('#page')?innerWidth/document.querySelector('#page').getBoundingClientRect().width:1,q=()=>{const b=e.getBoundingClientRect();return{x:b.x*f,y:b.y*f,width:b.width*f,height:b.height*f,top:b.top*f,bottom:b.bottom*f}};let r=q();if(e.closest('#page')&&(r.top<60||r.bottom>innerHeight-180)){e.scrollIntoView({block:'center'});r=q()}return [r.x+r.width/2,r.y+r.height/2]})()`); let p, q = await at(); do { p = q; await wait(130); q = await at(); } while (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1); await tapAt(...q); }; // waits until it stops moving
const swipe = async (a, b, n = 10, hold = 0) => { await touch('touchStart', [a]); for (let i = 1; i <= n; i++) { await touch('touchMove', [[a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]]); await wait(12); } if (hold) await wait(hold); await touch('touchEnd', []); await wait(600); };
const shot = (dir, n) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, n + '.png'), adb('exec-out', 'screencap', '-p')); };
module.exports = { wait, adb, sh, js, send, open, stop, connect, touch, tapAt, tap, swipe, shot, APK, PKG };
