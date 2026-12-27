// VER=5.2 node tests/swipes.js [1 or 2]   Swipes that are not straight: slanted ones, and ones that first roll a little the wrong way. Each must scroll the page.
const { wait, adb, sh, js, send, open, stop, connect, touch, APK, PKG } = require('./lib.js');
const path = async (pts, gap = 12) => { await touch('touchStart', [pts[0]]); for (const p of pts.slice(1)) { await touch('touchMove', [p]); await wait(gap); } await touch('touchEnd', []); await wait(700); };
const line = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
(async () => {
  if (!process.env.KEEP) { sh('pm uninstall ' + PKG); adb('install', APK); } await open(); let bad = 0;
  const pages = { Watched: "stack=[];tab='Watched';render(1)", title: "stack=[];go({v:'item',id:DB.items.find(i=>i.name==='The Endless Trail').id})", Settings: "stack=[];tab='Settings';render(1)" };
  const cases = { straight: line([200, 600], [200, 300]), 'slant 1.2 to 1': line([60, 600], [320, 383]), 'slant 1.6 to 1': line([60, 600], [340, 425]), 'curved start': [[120, 600], [138, 592], [156, 580], ...line([165, 560], [200, 300], 9)],
    'down 18, then up': [[200, 500], [200, 509], [200, 518], ...line([200, 512], [200, 230], 11)], 'down 40, then up': [[200, 500], [200, 520], [200, 540], ...line([200, 525], [200, 230], 11)] };
  const part = process.argv[2]; // 1 = slanted, 2 = right after a bounce, none = all
  if (part !== '2') for (const [p, go] of Object.entries(pages)) for (const [c, pts] of Object.entries(cases)) { await js(go + ';scrollTo(0,0);0'); await wait(500); await path(pts); const y = Math.round(await js('scrollY')), ok = y > 90; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', p, '|', c, '| scrolled', y); }
  if (part !== '1') {
  // the next swipe while the page still springs back from the last one: it must scroll at once, whatever the moment
  for (const [name, from, first, next] of [['top', '0', line([200, 300], [200, 480], 6), line([200, 600], [200, 330], 6)], ['bottom', '99999', line([200, 600], [200, 420], 6), line([200, 300], [200, 570], 6)]]) for (const ms of [60, 120, 180, 240, 300, 400]) {
    await js(pages.Watched + `;scrollTo(0,${from});0`); await wait(400); const at = await js('scrollY'); for (const [pts, rest] of [[first, ms], [next, 700]]) { await touch('touchStart', [pts[0]]); for (const q of pts.slice(1)) { await touch('touchMove', [q]); await wait(8); } await touch('touchEnd', []); await wait(rest); }
    const y = Math.round(Math.abs(await js('scrollY') - at)), ok = y > 90; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', 'again after', ms, 'ms at the', name, '| scrolled', y);
  }
  // the same moment held still: one pixel past its place
  for (const v of [-1.2, 1.2]) { await js(pages.Watched + `;scrollTo(0,${v < 0 ? 0 : 99999});0`); await wait(400); const at = await js('scrollY'); await js(`globalThis.homeWas=rub.home;rub.home=()=>{};rub.y=${v};0`); const pts = v < 0 ? line([200, 600], [200, 330], 6) : line([200, 300], [200, 570], 6); await path(pts); const y = Math.round(Math.abs(await js('scrollY') - at)), ok = y > 90; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', 'swipe at', v, 'px past | scrolled', y); await js('rub.home=homeWas;0'); }
  await js('rub.stop();0');
  }
  // the stretch: sideways still springs and never scrolls or changes the page, a pull at the top still stretches
  for (const [c, pts, ax] of [['sideways', line([320, 420], [60, 430]), 'x'], ['pull down at the top', line([200, 300], [200, 560]), 'y']]) { await js(pages.title + ';scrollTo(0,0);0'); await wait(500); await touch('touchStart', [pts[0]]); for (const q of pts.slice(1)) { await touch('touchMove', [q]); await wait(16); } const at = Math.round(await js('rub.' + ax)); await touch('touchEnd', []); await wait(900); const r = await js('[rub.x,rub.y,scrollY]'), ok = Math.abs(at) > 60 && !r.some(Math.round); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', c, 'stretched', at, 'after', r.join()); }
  stop(); console.log(bad + ' bad'); process.exit(bad ? 1 : 0);
})();
