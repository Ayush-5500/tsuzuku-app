// VER=5.2 node tests/bounce.js   How far the stretched page trails behind a real finger, which drags a scrolled page past its top. Virtual phone only.
const { wait, adb, sh, js, open, stop, connect, APK, PKG } = require('./lib.js');
(async () => {
  sh('pm uninstall ' + PKG); adb('install', APK); await open(); const d = await js('devicePixelRatio'), out = [];
  for (let n = 0; n < 5; n++) {
    await js(`(()=>{stack=[];tab='Watched';render(1);scrollTo(0,120);window.BP=[];window.BT=0;addEventListener('touchstart',e=>{BT=e.timeStamp;(function f(t){BP.push([t-BT,rub.y,scrollY]);if(BP.length<200)requestAnimationFrame(f)})(performance.now())},{once:true,passive:true});})();0`); await wait(500);
    sh('input swipe 60 700 60 2000 1300'); await wait(300);
    const P = await js('window.BP'), room = await js('innerHeight'), v = 1300 / d / 1300, o = 120 + 8; // px the finger spends on scrolling, with the engine's own slack
    const S = P.filter(p => p[0] > (o + 60) / v && p[0] < 1280).map(p => { const f = (p[0] * v - o) * .55 / room; return [(1 - 1 / (f + 1)) * room, p[1]]; }), jump = S.map((s, k) => k ? Math.abs(s[1] - S[k - 1][1]) : 0);
    out.push([S.reduce((a, s) => a + Math.abs(s[0] - s[1]), 0) / S.length, Math.max(...jump), S.length]);
  }
  out.sort((a, b) => a[0] - b[0]); console.log(process.env.VER || '5.2', 'trails the finger by px, biggest jump, frames:', out.map(x => x.map(v => v.toFixed(1)).join(' / ')).join('  |  ')); stop(); process.exit(0);
})();
