// node build.js [version]  ->  dist/www: the page, its fonts and the posters, packed into the APK by android/build.ps1
const fs = require('fs'), path = require('path'), here = f => path.join(__dirname, f), read = f => fs.readFileSync(here(f), 'utf8');
const seed = JSON.parse(read('data/seed.json')), www = here('dist/www');
for (const i of seed.items) { if (fs.existsSync(here(`data/posters/${i.id}.webp`))) i.img = `p${i.id}.webp`; if (i.name === 'Naruto') i.guide = true; }
// episodes per season for the sample titles: the total shared out evenly
seed.sizes = Object.fromEntries(seed.items.filter(i => i.seasons > 1 && i.total && !i.guide).map(i => [i.id, Array.from({ length: i.seasons }, (_, k) => Math.floor(i.total * (k + 1) / i.seasons) - Math.floor(i.total * k / i.seasons))]));
// canon (c) and filler (f) for two sample titles, one text per season, invented like the titles
const fill = (n, a, b) => 'c'.repeat(a - 1) + 'f'.repeat(b - a + 1) + 'c'.repeat(n - b);
seed.ani = Object.fromEntries(seed.items.map(i => [i.id, 0])); // the sample titles are invented: Check For New Seasons leaves them out
seed.types = { 14: [fill(75, 41, 45), fill(75, 7, 9)], 18: seed.sizes[18].map(n => fill(n, 21, 24)) };
// the opening is part of the page itself, so it covers the screen from the first frame. Every stroke and letter is its own small layer that flies in.
const M = JSON.parse(read('src/mark.json')), pc = n => (n / 1.08).toFixed(2) + '%';
const fly = (k, n) => { const a = (k * 137.5 + 20) * Math.PI / 180; return `--x:${Math.round(Math.cos(a) * 60)}vmax;--y:${Math.round(Math.sin(a) * 60)}vmax;--r:${(k % 2 ? -1 : 1) * (120 + k * 23 % 130)}deg;--d:${(k / n * .2).toFixed(3)}s`; }; // from all sides, all landing together
const kanji = M.strokes.map(s => `<path d="${s.d}" stroke-width="${s.w}"/>`).join('');
const intro = `<div id=intro aria-hidden=true><div class=mark><i class=glow></i><svg class=burst viewBox="0 0 108 108"><path d="${M.burst}" fill="#de3e4a" stroke="#de3e4a" stroke-width=8 stroke-linejoin=round /><path d="${M.burst}" fill="#fff" stroke="${M.ink}" stroke-width=2.4 stroke-linejoin=round /></svg>
${M.strokes.map((s, k) => `<svg class=fly viewBox="${s.box.join(' ')}" style="left:${pc(s.box[0])};top:${pc(s.box[1])};width:${pc(s.box[2])};height:${pc(s.box[3])};${fly(k, 13)}"><path d="${s.d}" fill=none stroke="#fff" stroke-width="${s.w}"/></svg>`).join('')}
<svg class=inked viewBox="0 0 108 108" fill=none stroke="${M.ink}">${kanji}</svg></div><b>${[...'TSUZUKU'].map((c, k) => `<span class=fly style="${fly(k + 4, 11)}">${c}</span>`).join('')}</b></div>`;
const js = `const SEED = ${JSON.stringify(seed)}, VERSION = ${JSON.stringify(process.argv[2] || '5.2')};\n` + ['logic', 'ui'].map(n => read(`src/${n}.js`).replace(/^if \(typeof module.*$/m, '')).join('\n;\n');
new Function(js); // stops here on a syntax error or a name declared twice
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
for (const f of ['gab.ttf', 'fig.ttf']) fs.copyFileSync(here('src/' + f), path.join(www, f)); for (const f of fs.readdirSync(here('data/posters'))) fs.copyFileSync(here('data/posters/' + f), path.join(www, 'p' + f)); // no subfolder: aapt2 on Windows writes its slash the wrong way round
fs.writeFileSync(here('dist/seed.json'), JSON.stringify(seed));
fs.writeFileSync(path.join(www, 'index.html'), `<!doctype html><html lang=en><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover"><title>Tsuzuku</title><style>${read('src/style.css')}</style><body>${intro}<div id=bg></div><main id=page></main><div id=fade></div><div id=dock></div><nav id=nav class=sl></nav><div id=shade></div><div id=sheet role=dialog></div><div id=toast role=status></div><script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
console.log('built dist/www,', seed.items.length, 'titles');
