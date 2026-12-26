// node data/icon.js   draws the app symbol: an ink circle left open ("to be continued") around a play mark.
// Writes the launcher icon (android/res/drawable/ic_fg.xml) and src/mark.json, which the opening animation uses.
const fs = require('fs'), path = require('path'), out = f => path.join(__dirname, '..', f);
const C = 54, R = 25.5, f = n => n.toFixed(2), at = (r, a) => [f(C + r * Math.cos(a)), f(C + r * Math.sin(a))].join(','), rad = d => d * Math.PI / 180;
/** A brush stroke along the circle: thick where the brush lands, thin where it lifts. in/out(t) = distance from the middle line. */
function stroke(from, to, inner, outer) {
  const N = 72, a = [], b = []; for (let i = 0; i <= N; i++) { const t = i / N, g = rad(from + (to - from) * t); a.push(at(R + outer(t), g)); b.push(at(R - inner(t), g)); }
  return `M${a.join('L')}L${b.reverse().join('L')}Z`;
}
const land = t => Math.min(1, Math.sqrt(t / .05)), START = -52, END = 262;
const body = stroke(START, END, t => land(t) * (4.1 - 3.3 * t ** 1.4) + .1 * Math.sin(t * 31), t => land(t) * (3.9 - 2.9 * t ** 1.2) + .14 * Math.sin(t * 23));
// the dry end of the brush: two hairs that run on past the stroke
const hair = [stroke(196, 279, t => .1 + .45 * Math.sin(Math.PI * t), t => .1 + .45 * Math.sin(Math.PI * t)).replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => { const k = 1.115; return f(C + (x - C) * k) + ',' + f(C + (y - C) * k); }),
  stroke(212, 270, t => .1 + .35 * Math.sin(Math.PI * t), t => .1 + .35 * Math.sin(Math.PI * t)).replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => { const k = .885; return f(C + (x - C) * k) + ',' + f(C + (y - C) * k); })];
const play = 'M48.2,43.6Q46.6,42.7 46.6,44.6V63.4Q46.6,65.3 48.2,64.4L64.4,55.2Q66.3,54 64.4,52.8Z', dot = [C + R * Math.cos(rad(-73)), C + R * Math.sin(rad(-73))].map(f);
const mark = { ring: [body, ...hair], play, dot, start: START, end: 282, r: R }; module.exports = mark;
if (require.main === module) {
  fs.writeFileSync(out('src/mark.json'), JSON.stringify(mark));
  const grad = (x1, y1, x2, y2, a, b) => `<aapt:attr name="android:fillColor"><gradient android:type="linear" android:startX="${x1}" android:startY="${y1}" android:endX="${x2}" android:endY="${y2}" android:startColor="${a}" android:endColor="${b}"/></aapt:attr>`;
  fs.writeFileSync(out('android/res/drawable/ic_fg.xml'), `<!-- made by data/icon.js -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
${mark.ring.map(d => `    <path android:pathData="${d}">${grad(76, 32, 32, 76, '#FFFF6B6F', '#FFC9283A')}</path>`).join('\n')}
    <path android:pathData="${play}">${grad(48, 42, 58, 66, '#FFFFFFFF', '#FFCFDCE8')}</path>
    <path android:fillColor="#5CCBFF" android:pathData="M${dot[0] - 2.4},${dot[1]}a2.4,2.4 0,1 1,4.8 0a2.4,2.4 0,1 1,-4.8 0z"/>
</vector>`);
}
