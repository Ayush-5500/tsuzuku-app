// Counting, the Naruto guide, Excel files and backups. No screen code here, so tests/logic.js can run it in node.
const STAT = ['Done', 'On Going', 'On Hold', 'Dropped', 'About To'], MSTAT = ['Reading', 'Done', 'To Read'];
const of = (list, kind) => DB.items.filter(i => i.list === list && (!kind || i.kind === kind));
const sum = (a, f) => a.reduce((s, x, k) => s + (f(x, k) || 0), 0);
const animeHours = kind => sum(of('anime', kind), i => i.seen) * DB.set.animeMin / 60;
const dramaHours = kind => sum(of('drama', kind), i => i.seen * (i.min || DB.set.dramaMin)) / 60;
const nf = n => Math.round(n).toLocaleString('en-US'), n1 = n => (Math.round(n * 10) / 10).toString();
const snap = v => Math.min(10, Math.max(1, Math.round(v * 10) / 10)); // ratings move in exact tenths

/** Adds n episodes or chapters. Stops at the total, starts an "About To" show, finishes it at the last one. */
function addTo(i, n) {
  if (i.guide) { for (let k = 0; k < n; k++) { const x = nextEp(); if (!x) break; mark(x.k, [x.e], true); } }
  else if (i.gd && i.total) { const e = epsOf(i); for (let k = 0; k < n; k++) { const x = nextOf(i, e); if (!x) break; e[x.s] = e[x.s].slice(0, x.e - 1) + '1' + e[x.s].slice(x.e); } return setEps(i, e); }
  else i.seen = Math.max(0, i.total ? Math.min(i.total, (i.seen || 0) + n) : (i.seen || 0) + n);
  moved(i, n > 0);
}
/** After the watched number changed: the status follows it. */
function moved(i, up) {
  const manga = i.list === 'manga';
  if (i.seen && (i.status === 'About To' || i.status === 'To Read')) i.status = manga ? 'Reading' : 'On Going';
  if (DB.set.autoDone && i.total && i.seen >= i.total && up && !(manga && i.release !== 'Finished')) i.status = 'Done';
  i.t = Date.now();
}

// ---- seasons and episodes. i.eps = one text per season, a 1 or 0 for each episode; it is only stored once the user ticked or changed something.
// SEED.sizes = the usual season sizes by title. The user's own numbers (seasons, total, seen) always win: epsOf() fits the ticks to them.
function epsOf(i) {
  if (i.guide) return ['naruto', 'shippuden'].map(k => DB.guide[k].seen);
  const s = i.eps ? [...i.eps] : (SEED.sizes[i.id] || []).map(n => '0'.repeat(n)), n = i.seasons || s.length || +!!(i.total || i.seen); if (!n) return [];
  while (s.length < n) s.push(''); s.length = n;
  let more = Math.max(i.total || 0, i.seen || 0) - sum(s, x => x.length); if (!i.total) more = Math.max(0, more);
  if (more > 0) s[n - 1] += '0'.repeat(more); for (let k = n - 1; more < 0; k--) { const cut = Math.min(s[k].length, -more); s[k] = s[k].slice(0, s[k].length - cut); more += cut; }
  const a = [...s.join('')], no = s.flatMap((x, k) => [...x].map((_, e) => isSkip(i, k, e + 1))); let d = (i.seen || 0) - a.filter(x => x === '1').length; const p = a.lastIndexOf('1');
  if (d > 0) { const gaps = a.map((_, k) => (p + 1 + k) % a.length).filter(k => a[k] !== '1'); [...gaps.filter(k => !no[k]), ...gaps.filter(k => no[k])].slice(0, d).forEach(k => a[k] = '1'); } // on from the last watched one, then the gaps, the ones marked Skip only when nothing else is left
  for (; d < 0; d++) a[a.lastIndexOf('1')] = '0';
  let at = 0; return s.map(x => a.slice(at, at += x.length).join(''));
}
const isSkip = (i, s, e) => (i.gd || []).some(b => b.s === s && b.l === 'b' && b.a <= e && b.b >= e);
/** The highest watched number that ticks no Skip episode. */
const most = i => i.gd && i.total ? sum(epsOf(i), (x, s) => [...x].filter((w, e) => w === '1' || !isSkip(i, s, e + 1)).length) : Infinity;
/** Stores new seasons and brings the title's own numbers in line with them. */
function setEps(i, eps) {
  const was = i.seen || 0, old = sum(epsOf(i), x => x.length), now = sum(eps, x => x.length);
  i.eps = eps; i.seasons = eps.length; if (now !== old || i.total) i.total = now || undefined; i.seen = sum(eps, x => x.split('1').length - 1); if (i.seen !== was) moved(i, i.seen > was); i.t = Date.now();
}
function dropSeason(i, k) {
  const eps = epsOf(i).filter((_, j) => j !== k); // before the guide moves
  const names = Array.from({ length: i.seasons || 0 }, (_, j) => i.sNotes?.[j + 1]); names.splice(k, 1);
  if (typesOf(i).length) i.types = typesOf(i).filter((_, j) => j !== k); if (i.gd) i.gd = i.gd.filter(b => b.s !== k).map(b => b.s > k ? { ...b, s: b.s - 1 } : b);
  delete i.newS; setEps(i, eps); i.sNotes = Object.fromEntries(names.flatMap((n, j) => n ? [[j + 1, n]] : []));
}

// ---- the episode guide of any other anime. i.gd = the user's own blocks { s: season, a, b: first and last episode, n: name, l: label c g b }; having it, even empty, means the guide is on.
// Episodes outside those blocks are grouped by the packed list: canon, filler (f, until the user says good or skip), or not known (.)
const typesOf = i => i.types || SEED.types[i.id] || [];
function blocks(i, s, eps = epsOf(i)) {
  const len = eps[s]?.length || 0, t = typesOf(i)[s] || '', own = (i.gd || []).filter(b => b.s === s && b.a <= len).map(b => ({ ...b, b: Math.min(b.b, len), own: true })).sort((x, y) => x.a - y.a), out = [];
  for (let e = 1, k = 0; e <= len;) {
    if (own[k]?.a === e) { out.push(own[k]); e = own[k++].b + 1; continue; }
    const c = t[e - 1] || '.', a = e, stop = own[k]?.a ?? len + 1; while (e < stop && (t[e - 1] || '.') === c) e++;
    out.push({ s, a, b: e - 1, t: c });
  }
  return out;
}
/** Every episode of a title's guide: [season, episode, arc, kind, watched, first and last of its block]. */
const guideRows = i => epsOf(i).flatMap((q, s, eps) => blocks(i, s, eps).flatMap(b => Array.from({ length: b.b - b.a + 1 }, (_, n) => [s, b.a + n, b.n || '', kindOf(i, b, b.a + n), q[b.a + n - 1] === '1', b.a, b.b])));
/** What one episode of a block is: the user's label wins over the packed list. */
const kindOf = (i, b, e) => b.l || typesOf(i)[b.s]?.[e - 1] || '.';
/** Saves a block of the user. Older blocks give way where it lies over them. */
function setBlock(i, x) {
  i.eps = epsOf(i); // a new Skip label must not move the ticks that are already there
  i.gd = (i.gd || []).flatMap(b => b.s !== x.s || b.b < x.a || b.a > x.b ? [b] : [...(b.a < x.a ? [{ ...b, b: x.a - 1 }] : []), ...(b.b > x.b ? [{ ...b, a: x.b + 1 }] : [])]);
  if (x.n || x.l) i.gd.push(x); i.t = Date.now();
}
/** The next one worth watching: after the last watched episode, else the first gap. Skipped blocks are jumped over. */
function nextOf(i, eps = epsOf(i)) {
  const all = eps.flatMap((x, s) => { const skip = (i.gd || []).filter(b => b.s === s && b.l === 'b'); return [...x].map((w, k) => ({ s, e: k + 1, w: w === '1', no: skip.some(b => b.a <= k + 1 && b.b > k) })); }), last = all.findLastIndex(x => x.w), ok = x => !x.w && !x.no;
  const x = all.slice(last + 1).find(ok) || all.find(ok); return x ? { s: x.s, e: x.e } : null;
}

// ---- between To Watch and Watched. Nothing the user typed or ticked is lost on the way.
function toWatched(i) {
  Object.assign(i, { list: 'anime', status: i.movie ? 'Done' : 'On Going', seen: i.seen || 0, t: Date.now() });
  if (i.movie) { i.movies = 1; delete i.total; } else if (!i.parts) i.seasons = epsOf(i).length || undefined;
}
function toWant(i) { i.list = 'want'; delete i.status; i.t = Date.now(); }

// ---- the same checks for the Edit page and the sheets. Returns what is wrong, or nothing.
function wrong(d) {
  if (!d.name) return 'Type the name first.';
  if (d.total && d.seen > d.total) return `Watched (${d.seen}) is more than the total (${d.total}).`;
  if (DB.items.some(i => i.id !== d.id && i.list === d.list && norm(i.name) && norm(i.name) === norm(d.name))) return 'This name is already in the list.';
}

// ---- one title, one list: Watched wins over To Watch
/** The same title in the other one of the two lists. */
const twin = d => { const o = { anime: 'want', want: 'anime' }[d.list], n = norm(d.name); return o && n ? DB.items.find(i => i.list === o && i.id !== d.id && norm(i.name) === n) : undefined; };
/** Puts a new or changed title into the list and returns the one that stays. With a twin only the one in Watched is kept; it takes over what only the other one knew. */
function put(d) {
  const t = twin(d), at = DB.items.findIndex(i => i.id === d.id), fill = (a, b) => { for (const k of ['genre', 'vibe', 'story', 'topic', 'img', 'rel', 'total', 'where', 'note', 'rating', 'ani']) if (a[k] === undefined || a[k] === '') if (b[k] !== undefined) a[k] = b[k]; return a; };
  if (t && d.list === 'want') { fill(t, d); if (at >= 0) DB.items.splice(at, 1); return t; }
  if (t && at < 0) { toWatched(t); return Object.assign(t, d, { id: t.id }); } // keeps its number: seasons and episode labels belong to it
  if (at < 0) DB.items.push(Object.assign(d, { id: DB.next++ })); else DB.items[at] = d;
  if (t) { fill(d, t); DB.items = DB.items.filter(i => i !== t); } return d;
}

// ---- Naruto guide: SEED.naruto holds the episode types and arcs, DB.guide only what the user changed or watched
const G = k => SEED.naruto[k], arcOf = (k, e) => G(k).arcs.findIndex(a => a.eps.includes(e));
const typeOf = (k, e, n = arcOf(k, e)) => { const l = DB.guide[k].labels[n]; return 'cgb'.includes(l) && l ? l : G(k).types[e - 1]; };
const saw = (k, e) => DB.guide[k].seen[e - 1] === '1';
const count = k => DB.guide[k].seen.split('1').length - 1;
function labelOf(k, n) {
  const a = G(k).arcs[n], l = DB.guide[k].labels[n];
  if (a.eps.every(e => saw(k, e))) return 'w';
  if (l) return l;
  const c = { c: 0, g: 0, b: 0 }; a.eps.forEach(e => c[G(k).types[e - 1]]++);
  return Object.keys(c).sort((x, y) => c[y] - c[x])[0];
}
function mark(k, eps, on) {
  const s = [...DB.guide[k].seen]; eps.forEach(e => s[e - 1] = on ? '1' : '0'); DB.guide[k].seen = s.join('');
  const i = DB.items.find(i => i.guide); if (i) { i.seen = count('naruto') + count('shippuden'); i.t = Date.now(); }
}
/** The next one worth watching: after the last watched episode, jumping over bad filler. */
function nextEp() {
  for (const k of count('shippuden') ? ['shippuden'] : ['naruto', 'shippuden'])
    for (let e = DB.guide[k].seen.lastIndexOf('1') + 2; e <= G(k).types.length; e++) if (typeOf(k, e) !== 'b') return { k, e };
  return null;
}
function goal(x = nextEp()) {
  if (!x) return 0;
  const m = Math.max(0, ...G(x.k).arcs.flatMap((a, n) => DB.guide[x.k].labels[n] === 'goal' ? a.eps : [])); return m >= x.e ? m : 0;
}

// ---- To Watch filters
const TOPICS = {
  shonen: [['Sci-Fi and mind games', i => /Sci-Fi, Mecha/.test(i.topic)], ['Deep stories', i => /Masterpiece/.test(i.topic)], ['Modern shonen', i => /Modern/.test(i.topic)], ['Battle classics', i => /Classics/.test(i.topic)], ['Sports and strategy', i => /Sports/.test(i.topic)],
    ['Comedy and chaos', i => /Comedy, Satire/.test(i.topic)], ['Isekai and gaming', i => /Isekai/.test(i.topic)], ['Dark and survival', i => /Dark Fantasy, Surv/.test(i.topic)], ['Short, 13 or less', i => i.total && i.total <= 13], ['Long, 50 or more', i => i.total >= 50]],
  romance: [['Funny', i => /Comedy|Parody/.test(i.genre)], ['Sweet and wholesome', i => /Wholesome|Sweet|Cute|Adorable|Heartwarming|Fluffy|Cozy|Pure/i.test(i.vibe)], ['Will make you cry', i => /Tragic|Heartbreak|Tearjerker|Bittersweet|Melancholic|Emotional/i.test(i.vibe)], ['School', i => /School|Coming/.test(i.genre)], ['Fantasy and magic', i => /Fantasy|Supernatural/.test(i.genre)],
    ['Sci-Fi and action', i => /Sci-Fi|Action|Martial/.test(i.genre)], ['Harem', i => /Harem/.test(i.genre)], ['Movies', i => i.movie], ['Short, 13 or less', i => i.total && i.total <= 13], ['Long, 24 or more', i => i.total >= 24]]
};

// ---- release dates from AniList: follow sequels and prequels, plus movies of the main show
const REL_ST = { FINISHED: 'Finished', RELEASING: 'Airing now', NOT_YET_RELEASED: 'Coming', CANCELLED: 'Cancelled', HIATUS: 'On a break' };
const relNext = (m, first) => (m.relations?.edges || []).filter(e => e.node.type === 'ANIME' && e.node.format !== 'MUSIC' && (/^(PRE|SE)QUEL$/.test(e.relationType) || first && e.relationType === 'SIDE_STORY' && e.node.format === 'MOVIE')).map(e => e.node.id);
const ymd = d => !d?.year ? '' : d.year + (d.month ? '-' + String(d.month).padStart(2, '0') : '');
function relList(nodes) {
  return nodes.filter(m => [null, 'TV', 'TV_SHORT', 'ONA', 'MOVIE'].includes(m.format)).map(m => ({ n: m.title.english || m.title.romaji, s: REL_ST[m.status] || '', a: ymd(m.startDate), b: m.status === 'FINISHED' && m.format !== 'MOVIE' ? ymd(m.endDate) : '', ...(m.format === 'MOVIE' ? { m: 1 } : {}) }))
    .sort((a, b) => (a.a || '9999') < (b.a || '9999') ? -1 : 1);
}
/** Seasons and episodes that are out, from the main show and its sequels. "Part 2" and "Cour 2" belong to the season before. */
function seasonsOf(nodes) {
  const out = nodes.filter(m => /^(TV|TV_SHORT|ONA)$/.test(m.format) && /^(FINISHED|RELEASING|HIATUS)$/.test(m.status)), title = m => `${m.title.english || ''} ${m.title.romaji || ''}`;
  const eps = []; out.forEach((m, k) => { const n = '0'.repeat((m.status !== 'FINISHED' && m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : m.episodes) || 0); if (k && PART.test(title(m))) eps[eps.length - 1] += n; else eps.push(n); });
  return { seasons: eps.length, total: sum(eps, x => x.length), eps };
}
const PART = /\b(part|cour) ?([2-9]|ii+)\b/i, isOut = s => ['Finished', 'Airing now', 'On a break'].includes(s), named = m => m.title.english || m.title.romaji;
/** What came out since the release list of this title was made: [{ n, s, a, eps, part }]. Compared by name and date, never by counting: the user's own numbers differ on purpose. */
function newSeasons(i, nodes) {
  const out = nodes.filter(m => /^(TV|TV_SHORT|ONA)$/.test(m.format) && isOut(REL_ST[m.status])).sort((a, b) => ymd(a.startDate) < ymd(b.startDate) ? -1 : 1).map((m, k) => ({ n: named(m), s: REL_ST[m.status], a: ymd(m.startDate), b: m.status === 'FINISHED' ? ymd(m.endDate) : '', eps: m.episodes || (m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : 0), part: k > 0 && PART.test(`${m.title.english || ''} ${m.title.romaji || ''}`) }));
  if (!i.rel?.length) return out.filter(x => !x.part).slice(Math.max(1, epsOf(i).length)); // nothing to compare with: only what goes past the user's own seasons
  return out.filter(x => !i.rel.some(r => isOut(r.s) && (r.n === x.n || r.a && r.a === x.a)));
}
/** Takes the new release list over, except rows still waiting for the user's answer, so they are asked again next time. A list edited by hand stays as it is. */
function newRel(i, nodes, open) { if (i.relMine) return; const old = i.rel || [], l = relList(nodes).map(r => open.some(x => x.n === r.n) ? old.find(o => o.n === r.n) || { ...r, s: 'Coming' } : r); if (l.length) i.rel = l; }
/** The user's answer. Add puts the season in as not watched; both answers are remembered in the release list. */
function answerSeason(i, x, add) {
  const row = { n: x.n, s: x.s, a: x.a, b: x.b }, at = (i.rel || []).findIndex(r => r.n === x.n); i.rel = [...(i.rel || [])]; if (at < 0) i.rel.push(row); else i.rel[at] = row; i.t = Date.now(); if (!add) return;
  const e = epsOf(i), z = '0'.repeat(x.eps); if (!x.part || !e.length) e.push(''); const k = e.length - 1, from = e[k].length; e[k] += z; setEps(i, e); i.newS = [k, from]; // season, and how many of its episodes were there before
}
/** The label stays until the first new episode is watched. */
const isNew = i => !!i.newS && /^0+$/.test((epsOf(i)[i.newS[0]] || '').slice(i.newS[1]));
const MON = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Oct 2027" or "2027" to 2027-10 or 2027. Empty stays empty, anything else gives null. */
const ymIn = s => { s = (s || '').trim(); if (!s) return ''; const m = s.match(/^(?:([a-z]{3})[a-z]*\.?,? +)?((?:19|20)\d\d)$/i), k = m && m[1] ? MON.findIndex(x => x.toLowerCase() === m[1].toLowerCase()) : 0; return !m || k < 0 ? null : m[2] + (k ? '-' + String(k).padStart(2, '0') : ''); };
const when = s => s ? ((MON[+s.slice(5, 7)] || '') + ' ' + s.slice(0, 4)).trim() : '';

// ---- Excel (.xlsx) = a zip of small XML files
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(files) { // stored, not squeezed
  const enc = new TextEncoder(), out = [], dir = []; let at = 0, size = 0;
  const rec = (sig, len, set) => { const b = new Uint8Array(len), v = new DataView(b.buffer); v.setUint32(0, sig, true); set.forEach(([o, n, x]) => n === 2 ? v.setUint16(o, x, true) : v.setUint32(o, x, true)); return b; };
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text), c = crc(d);
    out.push(rec(0x04034b50, 30, [[4, 2, 20], [6, 2, 0x800], [12, 2, 33], [14, 4, c], [18, 4, d.length], [22, 4, d.length], [26, 2, n.length]]), n, d);
    dir.push(rec(0x02014b50, 46, [[4, 2, 20], [6, 2, 20], [8, 2, 0x800], [14, 2, 33], [16, 4, c], [20, 4, d.length], [24, 4, d.length], [28, 2, n.length], [42, 4, at]]), n);
    at += 30 + n.length + d.length; size += 46 + n.length;
  }
  const all = [...out, ...dir, rec(0x06054b50, 22, [[8, 2, files.length], [10, 2, files.length], [12, 4, size], [16, 4, at]])], b = new Uint8Array(at + size + 22);
  let p = 0; for (const x of all) { b.set(x, p); p += x.length; } return b;
}
async function unzip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), dec = new TextDecoder(), out = {}; let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('not an Excel file');
  let p = v.getUint32(e + 16, true);
  for (let k = v.getUint16(e + 10, true); k--;) {
    const how = v.getUint16(p + 10, true), len = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true), name = dec.decode(b.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (!/\.(xml|rels)$/.test(name)) continue;
    const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = b.slice(s, s + len);
    out[name] = how ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw);
  }
  return out;
}
const xe = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const xd = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, c) => c[0] === '#' ? String.fromCodePoint(c[1] === 'x' ? parseInt(c.slice(2), 16) : +c.slice(1)) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[c] ?? m);
const colName = n => (n > 25 ? String.fromCharCode(64 + Math.floor(n / 26)) : '') + String.fromCharCode(65 + n % 26);
const FILL = ['990000', '93C47D', 'F1C232', 'B388FF', 'E06666', '76A5AF']; // header, then the user's own status colours in STAT order
/** tabs: [[name, widths, rows, how many rows stand above the header]]. A cell is text, a number, or { f: formula, v: its value }. Returns the file's bytes. */
function xlsx(tabs) {
  const sheet = ([, w, rows, top = 0]) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${top + 1}" topLeftCell="A${top + 2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x, i) => `<col min="${i + 1}" max="${i + 1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, y) => `<row r="${y + 1}">${r.map((c, x) => {
    if (c === null || c === undefined || c === '') return ''; const at = `${colName(x)}${y + 1}`, k = STAT.indexOf(c), s = y > top ? (k >= 0 ? ` s="${k + 2}"` : '') : ' s="1"';
    if (c.f) return `<c r="${at}"${s}><f>${c.f}</f><v>${c.v}</v></c>`;
    return typeof c === 'number' ? `<c r="${at}"${s}><v>${c}</v></c>` : `<c r="${at}"${s} t="inlineStr"><is><t xml:space="preserve">${xe(c)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', C = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    ['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${C}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${C}.styles+xml"/>${tabs.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${C}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${tabs.map(([n], i) => `<sheet name="${xe(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${tabs.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${tabs.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${H}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="${FILL.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${FILL.map(c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${FILL.length + 1}"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${FILL.map((_, i) => `<xf numFmtId="0" fontId="${i ? 0 : 1}" fillId="${i + 2}" borderId="0" xfId="0" applyFill="1" applyFont="1"/>`).join('')}</cellXfs></styleSheet>`],
    ...tabs.map((t, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(t)])]);
}
/** Reads any .xlsx: [[tab name, rows]], a row being an array of text or numbers. */
async function readXlsx(bytes) {
  const f = await unzip(bytes), wb = f['xl/workbook.xml'], rels = f['xl/_rels/workbook.xml.rels']; if (!wb || !rels) throw Error('not an Excel file');
  const text = x => [...x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m => xd(m[1])).join(''), shared = [...(f['xl/sharedStrings.xml'] || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => text(m[1]));
  const attr = (t, a) => xd((t.match(new RegExp(`\\s${a}="([^"]*)"`)) || [])[1] || ''), path = Object.fromEntries([...rels.matchAll(/<Relationship\s[^>]*>/g)].map(m => [attr(m[0], 'Id'), attr(m[0], 'Target').replace(/^\/?(xl\/)?/, 'xl/')]));
  return [...wb.matchAll(/<sheet\s[^>]*>/g)].map(m => {
    const rows = [];
    for (const r of (f[path[attr(m[0], 'r:id')]] || '').matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const [, col, row] = attr(' ' + r[1], 'r').match(/([A-Z]+)(\d+)/) || [], t = attr(' ' + r[1], 't'), v = (r[2]?.match(/<v[^>]*>([\s\S]*?)<\/v>/) || [])[1];
      const val = t === 's' ? shared[+v] : t === 'inlineStr' ? text(r[2] || '') : v === undefined ? undefined : t === 'str' || t === 'e' ? xd(v) : +v;
      if (col && val !== undefined && val !== '') (rows[row - 1] ||= [])[[...col].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1] = val;
    }
    return [attr(m[0], 'name'), Array.from(rows, r => r || [])];
  });
}

const seasonCells = (i, n) => { const s = i.seasons || 0, c = k => `Season-${k}` + (i.sNotes?.[k] ? ` (${i.sNotes[k]})` : ''); return s > n ? [c(1), 'To', c(s), ...Array(n - 3).fill('')] : Array.from({ length: n }, (_, k) => k < s ? c(k + 1) : ''); };
/** Total, watched and left of one list. */
const totals = l => { const total = sum(l, i => i.total), seen = sum(l, i => i.seen); return { total, seen, left: Math.max(0, total - seen) }; };
/** The Time Spent sheet: [name, value, the setting behind it when it can be changed]. */
function timeRows() {
  const h = animeHours(), m = DB.set.movieHours, r = x => Math.round(x * 100) / 100, n = k => sum(of('anime', k), i => i.seen);
  return [['Shonen episodes', n('shonen')], ['Romance episodes', n('romance')], ['Total anime episodes', n()], ['Minutes per episode', DB.set.animeMin, 'animeMin'], ['Anime hours', r(h)], ['Anime days', r(h / 24)], ['Movie hours', m, 'movieHours'], ['Movie days', r(m / 24)], ['Total hours', r(h + m)], ['Total days', r((h + m) / 24)], ['K-drama hours', r(dramaHours('k'))], ['C-drama hours', r(dramaHours('c'))]];
}
function exportTabs() {
  // the total row stands above the header like in the user's own file; formulas, so it follows changes made in Google Sheets
  const add = (rows, l, T, W) => { const t = totals(l), col = c => `SUM(${colName(c)}3:${colName(c)}${rows.length + 1})`, r = ['', 'Total']; if (!l.length) return rows; r[T] = { f: col(T), v: t.total }; r[W] = { f: col(W), v: t.seen }; r[W + 1] = { f: `${col(T)}-${col(W)}`, v: t.total - t.seen }; r[W + 2] = 'left'; return [Array.from(r), ...rows]; };
  const tab = (name, w, rows, l, T, W) => [name, w, add(rows, l, T, W), +!!l.length];
  const W = (kind, n) => [['Sl.No', 'Anime Names', 'Rating', 'Status', 'Total Epi', 'Epi Watched', ...Array.from({ length: n }, (_, k) => `Season-${k + 1}`), 'Movies', 'Release Status', 'No Of Rewatches', 'Notes', 'Where I Watched It'], ...of('anime', kind).map((i, k) => [k + 1, i.name, i.rating || '', i.status, i.total, i.seen, ...seasonCells(i, n), i.movies, i.release, i.rewatches, i.note, i.where])];
  const eps = i => i.epsText || (i.movie ? 'Movie' : i.total);
  const D = kind => [['Sl.No', 'Drama Names', 'Rating', 'Status', 'Total Epi', 'Epi Watched', 'Minutes per Epi', 'Time(hrs)', 'About', 'Where I Watched It'], ...of('drama', kind).map((i, k) => [k + 1, i.name, i.rating || 0, i.status, i.total, i.seen, i.min, Math.round(i.seen * (i.min || DB.set.dramaMin) / 6) / 10, i.vibe, i.where])];
  const parts = DB.items.filter(i => i.parts);
  const tabs = [
    tab('Shounen Animes', [7, 38, 8, 11, 10, 12, 14, 12, 12, 12, 9, 18, 16, 10, 20], W('shonen', 4), of('anime', 'shonen'), 4, 5), tab('Romance Animes', [7, 50, 8, 11, 10, 12, 14, 14, 12, 9, 20, 16, 10, 20], W('romance', 3), of('anime', 'romance'), 4, 5),
    ['To Watch Shonen', [7, 38, 14, 28, 28, 40, 90], [['Slno', 'Name of Anime', 'No of Episodes', 'Genre', 'Vibe', 'Primary Category', 'Story Summary'], ...of('want', 'shonen').map((i, k) => [k + 1, i.name, eps(i), i.genre, i.vibe, i.topic, i.story])]],
    ['To Watch Romance', [7, 48, 32, 38, 30, 90], [['Slno', 'Name of Anime', 'Genre', 'Vibe', 'No of Episodes', 'Story Summary'], ...of('want', 'romance').map((i, k) => [k + 1, i.name, i.genre, i.vibe, eps(i), i.story])]],
    tab('K Drama', [7, 36, 8, 11, 10, 12, 16, 10, 40, 20], D('k'), of('drama', 'k'), 4, 5), tab('C Drama', [7, 36, 8, 11, 10, 12, 16, 10, 40, 20], D('c'), of('drama', 'c'), 4, 5),
    tab('Mangas', [7, 44, 11, 14, 14, 8, 20], [['Sl.No', 'Manga Names', 'Status', 'Total Chapters', 'Chapters Read', 'Rating', 'Release Status'], ...of('manga').map((i, k) => [k + 1, i.name, i.status, i.total, i.seen, i.rating || '', i.release])], of('manga'), 3, 4),
    ...parts.map(p => [p.name, [14, 44, 10, 12, 10], [['Arc', 'Name', 'Episodes', 'Type', 'Watched'], ...p.parts.map(x => [x.arc, x.name, x.total, x.type, x.done ? 'Yes' : ''])]]),
    ['Naruto Watch Order', [12, 10, 46, 14, 10], [['Series', 'Episode', 'Arc', 'Type', 'Watched'], ...['naruto', 'shippuden'].flatMap(k => Array.from(G(k).types, (_, j) => { const e = j + 1, n = arcOf(k, e); return [k === 'naruto' ? 'Naruto' : 'Shippuden', e, G(k).arcs[n].name, { c: 'Canon', g: 'Good filler', b: 'Bad filler' }[typeOf(k, e, n)], saw(k, e) ? 'Yes' : '']; }))]],
    ...DB.items.filter(i => i.gd).map(i => [i.name.slice(0, 25) + ' guide', [10, 10, 46, 14, 10], [['Season', 'Episode', 'Arc', 'Type', 'Watched'], ...guideRows(i).map(([s, e, arc, k, w]) => [s + 1, e, arc, { c: 'Canon', g: 'Good filler', b: 'Skip', f: 'Filler' }[k], w ? 'Yes' : ''])]]),
    ['Time Spent', [28, 14], [['Time Spent', ''], ...timeRows().map(r => r.slice(0, 2))]]
  ], used = new Set();
  for (const t of tabs) { const b = t[0].replace(/[\\/?*[\]:]/g, ' ').slice(0, 31).replace(/^[' ]+|[' ]+$/g, '') || 'Sheet'; let n = b; for (let k = 2; used.has(n.toLowerCase()); k++) n = b.slice(0, 28) + ' ' + k; used.add(n.toLowerCase()); t[0] = n; } // Excel refuses a file with two equal tab names
  return tabs;
}

const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const numIn = v => { const m = String(v ?? '').match(/\d+(\.\d+)?/); return m ? +m[0] : undefined; };
/** Works out what an Excel file would change. Nothing is touched until applyImport(). Never deletes anything. */
function planImport(tabs) {
  const add = [], edit = [], stray = tabs.filter(([, r]) => r.length).map(t => t[0]);
  const NAMES = { animenames: 'anime', nameofanime: 'want', dramanames: 'drama', manganames: 'manga' };
  for (const [tab, rows] of tabs) {
    const hr = rows.findIndex(r => r.some(c => NAMES[norm(c)])); if (hr < 0) continue;
    stray.splice(stray.indexOf(tab), 1);
    const head = Array.from(rows[hr], c => norm(c ?? '')), at = n => head.indexOf(n), nameCol = head.findIndex(h => NAMES[h]), list = NAMES[head[nameCol]];
    const kind = list === 'manga' ? 'manga' : list === 'drama' ? (/^c/i.test(tab) ? 'c' : 'k') : /roman/i.test(tab) ? 'romance' : /sh/i.test(tab) ? 'shonen' : at('story') >= 0 || at('primarycategory') < 0 && list === 'want' ? 'romance' : 'shonen';
    const noteCol = at('notes') >= 0 ? at('notes') : at('noofrewatches') + 1;
    for (const r of rows.slice(hr + 1)) {
      const name = String(r[nameCol] ?? '').replace(/\s+/g, ' ').trim(), g = n => at(n) >= 0 ? r[at(n)] : undefined; if (!name || (at('slno') >= 0 && g('slno') === undefined)) continue;
      const has = list === 'anime' ? !!String(g('status') ?? '').trim() || g('totalepi') !== undefined : true; if (!has) continue;
      const x = {}, put = (k, v) => { if (v !== undefined && v !== '' && !Number.isNaN(v)) x[k] = typeof v === 'string' ? v.trim() : v; };
      const st = String(g('status') ?? '').trim().toLowerCase();
      put('status', (list === 'manga' ? MSTAT : STAT).find(s => s.toLowerCase() === st)); put('rating', numIn(g('rating')));
      if (list === 'anime' || list === 'drama') { put('total', numIn(g('totalepi'))); put('seen', numIn(g('epiwatched'))); put('where', String(g('whereiwatchedit') ?? '')); }
      if (list === 'anime') { put('movies', numIn(g('movies'))); put('release', String(g('releasestatus') ?? '')); put('rewatches', numIn(g('noofrewatches'))); put('note', String(r[noteCol] ?? ''));
        const ns = head.flatMap((h, c) => /^season\d+$/.test(h) ? [String(r[c] ?? '').match(/season-?\s*(\d+)/i)?.[1]] : []).filter(Boolean).map(Number); if (ns.length) x.seasons = Math.max(...ns); }
      if (list === 'drama') { put('min', numIn(g('minutesperepi'))); put('vibe', g('about')); }
      if (list === 'manga') { put('total', numIn(g('totalchapters'))); put('seen', numIn(g('chaptersread'))); put('release', g('releasestatus')); }
      if (list === 'want') { const e = String(g('noofepisodes') ?? ''); if (/^movie/i.test(e)) x.movie = true; else { put('total', numIn(e)); if (e && !/^\d+(\.0)?$/.test(e)) x.epsText = e; } put('genre', String(g('genre') ?? '').replace(/,\s*and\s*$/, '')); put('vibe', g('vibe')); put('topic', g('primarycategory')); put('story', g('storysummary')); }
      const same = i => norm(i.name) === norm(name), old = DB.items.find(i => i.list === list && same(i) && i.kind === kind) || DB.items.find(i => i.list === list && same(i));
      if (old && list === 'want' && old.kind !== kind) continue; // the same title in both To Watch tabs: the app keeps one
      if (!old) { // Watched wins over To Watch
        if (list === 'want' && DB.items.some(i => i.list === 'anime' && same(i))) continue;
        if (!add.some(a => a.list === list && same(a))) add.push({ list, kind, name, ...(list === 'want' ? {} : { status: list === 'manga' ? 'To Read' : 'About To', seen: 0 }), ...x });
        continue;
      }
      if (old.guide) { delete x.seen; } if (old.parts) delete x.epsText;
      if (x.seen > old.seen) x.seen = Math.max(old.seen, Math.min(x.seen, most({ ...old, total: x.total ?? old.total }))); // episodes marked Skip stay out
      const d = Object.keys(x).filter(k => x[k] !== old[k] && !(k === 'rating' && !x[k] && !old[k])); if (d.length) edit.push({ id: old.id, name: old.name, from: Object.fromEntries(d.map(k => [k, old[k]])), to: Object.fromEntries(d.map(k => [k, x[k]])) });
    }
  }
  return { add, edit, stray };
}
function applyImport(p) {
  p.edit.forEach(e => Object.assign(DB.items.find(i => i.id === e.id), e.to, { t: Date.now() }));
  p.add.forEach(a => put({ ...a, t: Date.now() }));
}

// ---- starting data and backups
const SETTINGS = { theme: 'rain', accent: 'theme', glass: 'strong', bounce: true, text: 'normal', soft: 'soft', back: true, animeMin: 21, dramaMin: 60, movieHours: 12.5, unit: 'days', backup: 'weekly', guide: true, shelf: true, split: true, hideDramas: false, addBy: 1, open: 'Home', sort: 'sheet', autoDone: true, ask: true, seasons: true, intro: true, addN: 3, places: ['Crunchyroll', 'Netflix'] };
function fresh() {
  const items = JSON.parse(JSON.stringify(SEED.items)); let next = Math.max(...items.map(i => i.id)) + 1;
  return { v: 1, v51: 1, items, next, set: { ...SETTINGS }, guide: Object.fromEntries(Object.keys(SEED.naruto).map(k => [k, { seen: SEED.naruto[k].seen, labels: Object.fromEntries(SEED.naruto[k].arcs.flatMap((a, n) => a.label ? [[n, a.label]] : [])) }])) };
}
/** Empties the list. The Naruto card stays, back at episode 0, because its guide belongs to it. */
function empty_() { DB.items = DB.items.filter(i => i.guide); for (const k in DB.guide) mark(k, G(k).types.split('').map((_, n) => n + 1), false), DB.guide[k].labels = {}; for (const i of DB.items) { i.status = 'About To'; delete i.rating; delete i.note; delete i.where; } DB.set.movieHours = 0; }
/** Turns saved text into a list, or null when it is not ours. */
function readBackup(text) {
  try {
    const d = JSON.parse(text), ok = d.v === 1 && Array.isArray(d.items) && d.items.length && d.items.every(i => i && Number.isInteger(i.id) && typeof i.name === 'string' && ['anime', 'want', 'drama', 'manga'].includes(i.list)) && ['naruto', 'shippuden'].every(k => new RegExp(`^[01]{${SEED.naruto[k].types.length}}$`).test(d.guide?.[k]?.seen));
    if (!ok) return null;
    if (!d.v51) { for (const i of d.items) if (i.gd) i.eps = epsOf({ ...i, gd: undefined }); d.v51 = 1; } // until 5.1 typed numbers ticked Skip episodes too: what is ticked stays ticked
    d.set = { ...SETTINGS, ...d.set }; for (const k in d.guide) d.guide[k].labels ||= {}; d.next = Math.max(d.next || 0, ...d.items.map(i => i.id + 1)); return d;
  } catch { return null; }
}
if (typeof module !== 'undefined') module.exports = { empty_, xlsx, readXlsx, planImport, applyImport, fresh, readBackup, exportTabs, addTo, animeHours, dramaHours, nextEp, goal, mark, labelOf, count, snap, of, seasonsOf, ymIn, when, TOPICS, zip, unzip, typeOf, epsOf, setEps, dropSeason, blocks, kindOf, setBlock, nextOf, wrong, typesOf, most, toWatched, toWant, totals, timeRows, guideRows, twin, put, newSeasons, newRel, answerSeason, isNew };
