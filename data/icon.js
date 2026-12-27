// node data/icon.js   draws the logo: a manga burst with 続 ("to be continued"), its strokes drawn here, no font used.
// Writes the launcher icon (android/res/drawable/ic_fg.xml, ic_bg.xml) and src/mark.json, which the opening animation uses.
const fs = require('fs'), path = require('path'), out = f => path.join(__dirname, '..', f), f = n => +n.toFixed(2);
// [thickness, line] in a 100 x 100 box. The first 7 pieces are the left half of the letter
const KANJI = [[13, '25 1L8 19.5L23 34'], [13, '40 9L13 49'], [11, '3 51L38 47'], [11, '30 37L40 58'], [14, '22 48L22 100'], [11, '11 61L4 88'], [11, '32 61L40 82'],
  [12, '41 16L100 16'], [14, '69.5 0L69.5 32'], [11, '45 32L96 32'], [12.5, '47 63L47 47.5L93 47.5L93 63'], [13.5, '60 56Q60 82 40 94.5'], [13.5, '76 56L76 85Q76 92.5 83 92.5L93.5 92.5L94.5 78']];
const K = .41, at = (x, y) => [f(54 + (x - 50.5) * K), f(54 + (y - 50) * K)];
const strokes = KANJI.map(([w, s]) => { const pts = []; const d = 'M' + s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => { const p = at(+x, +y); pts.push(p); return p.join(' '); });
  const e = w * K * .75, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = f(Math.min(...xs) - e), y = f(Math.min(...ys) - e); return { d, w: f(w * K), box: [x, y, f(Math.max(...xs) + e - x), f(Math.max(...ys) + e - y)] }; });
const burst = 'M' + Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.2832 - .11, r = i % 2 ? 26.5 : [39, 35, 41, 36, 38][(i >> 1) % 5]; return `${f(54 + r * 1.04 * Math.cos(a))} ${f(54 + r * Math.sin(a))}`; }).join('L') + 'Z';
const mark = { burst, strokes, ink: '#151a2b', shade: '#7e0d22' }; module.exports = mark;
if (require.main === module) {
  fs.writeFileSync(out('src/mark.json'), JSON.stringify(mark));
  const V = body => `<!-- made by data/icon.js -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
${body}
</vector>`, S = 72 / 84; // launchers show the middle 72 of 108
  fs.writeFileSync(out('android/res/drawable/ic_fg.xml'), V(`  <group android:pivotX="54" android:pivotY="54" android:scaleX="${f(S)}" android:scaleY="${f(S)}">
    <group android:translateX="2.5" android:translateY="3"><path android:fillColor="${mark.shade}" android:pathData="${burst}"/></group>
    <path android:fillColor="#FFFFFF" android:strokeColor="${mark.ink}" android:strokeWidth="2.4" android:strokeLineJoin="round" android:pathData="${burst}"/>
${strokes.map(s => `    <path android:strokeColor="${mark.ink}" android:strokeWidth="${s.w}" android:pathData="${s.d}"/>`).join('\n')}
  </group>`));
  const dots = []; for (let r = 0, y = 18; y < 92; y += 4.2, r++) for (let x = 18 + (r % 2) * 4.2; x < 92; x += 8.4) { const a = ((x + y) / 2 - 47) / 38; if (a > .06) dots.push(`  <path android:fillColor="${mark.shade}" android:fillAlpha="${f(Math.min(1, a))}" android:pathData="M${f(x - 1.45)},${f(y)}a1.45,1.45 0,1 1,2.9 0a1.45,1.45 0,1 1,-2.9 0z"/>`); }
  fs.writeFileSync(out('android/res/drawable/ic_bg.xml'), V(`  <path android:pathData="M0,0H108V108H0Z"><aapt:attr name="android:fillColor"><gradient android:type="linear" android:startX="18" android:startY="18" android:endX="90" android:endY="90" android:startColor="#FFFF4B57" android:endColor="#FFC4182F"/></aapt:attr></path>
${dots.join('\n')}`));
}
