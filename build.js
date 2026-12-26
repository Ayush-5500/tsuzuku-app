// node build.js [version]  ->  dist/www: the page, its fonts and the posters, packed into the APK by android/build.ps1
const fs = require('fs'), path = require('path'), here = f => path.join(__dirname, f), read = f => fs.readFileSync(here(f), 'utf8');
const seed = JSON.parse(read('data/seed.json')), www = here('dist/www');
for (const i of seed.items) { if (fs.existsSync(here(`data/posters/${i.id}.webp`))) i.img = `p${i.id}.webp`; if (i.name === 'Naruto') i.guide = true; }
const js = `const SEED = ${JSON.stringify(seed)}, VERSION = ${JSON.stringify(process.argv[2] || '1.0')};\n` + ['logic', 'ui'].map(n => read(`src/${n}.js`).replace(/^if \(typeof module.*$/m, '')).join('\n;\n');
new Function(js); // stops here on a syntax error or a name declared twice
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
for (const f of ['gab.ttf', 'fig.ttf']) fs.copyFileSync(here('src/' + f), path.join(www, f)); for (const f of fs.readdirSync(here('data/posters'))) fs.copyFileSync(here('data/posters/' + f), path.join(www, 'p' + f)); // no subfolder: aapt2 on Windows writes its slash the wrong way round
fs.writeFileSync(here('dist/seed.json'), JSON.stringify(seed));
fs.writeFileSync(path.join(www, 'index.html'), `<!doctype html><html lang=en><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover"><title>Tsuzuku</title><style>${read('src/style.css')}</style><body><div id=bg></div><main id=page></main><div id=fade></div><nav id=nav class=sl></nav><div id=shade></div><div id=sheet role=dialog></div><div id=toast role=status></div><script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
console.log('built dist/www,', seed.items.length, 'titles, no poster:', seed.items.filter(i => !i.img).map(i => i.name).join('; ') || 'none');
