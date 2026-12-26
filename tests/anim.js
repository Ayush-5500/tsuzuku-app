// node tests/anim.js <folder>   the opening at fixed moments, and the bubble while it is dragged
const { wait, sh, js, open, stop, touch, shot } = require('./lib.js'), dir = process.argv[2];
(async () => {
  await open(); const html = require('fs').readFileSync(__dirname + '/../dist/www/index.html', 'utf8').match(/<div id=intro[\s\S]*?<b>TSUZUKU<\/b><\/div>/)[0];
  await js(`document.body.insertAdjacentHTML('afterbegin',${JSON.stringify(html)});document.querySelector('#intro').classList.add('play');document.getAnimations().forEach(a=>a.pause());0`);
  for (const t of [250, 550, 850, 1150, 1600, 2000, 2350, 2600]) { await js(`document.getAnimations().filter(a=>a.animationName?.startsWith('i-')).forEach(a=>a.currentTime=${t});0`); await wait(250); shot(dir, 'i' + String(t).padStart(4, '0')); }
  await js(`document.querySelector('#intro').remove();document.getAnimations().forEach(a=>a.finish());pickTab('To Watch');0`); await wait(900);
  const [x, y, w] = await js(`(()=>{const b=document.querySelector('#nav').getBoundingClientRect();return [b.x,b.y+b.height/2,b.width]})()`), at = k => x + 6 + (w - 12) / 6 * (k + .5);
  await touch('touchStart', [[at(2), y]]); await wait(500); shot(dir, 'n1'); for (let k = 2; k < 2.6; k += .1) { await touch('touchMove', [[at(k), y]]); await wait(16); } await wait(300); shot(dir, 'n2'); await touch('touchMove', [[at(3), y]]); await touch('touchEnd', []); await wait(1000); shot(dir, 'n3'); stop();
})().catch(e => { console.error(e.message); process.exit(1); });
