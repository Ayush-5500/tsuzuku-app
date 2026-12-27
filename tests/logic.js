// node tests/logic.js   Checks the counting, Naruto guide, Excel files and backups. Extra .xlsx paths are imported too.
const fs = require('fs'), assert = require('assert'), path = require('path');
global.SEED = JSON.parse(fs.readFileSync(path.join(__dirname, '../dist/seed.json'), 'utf8'));
const L = require('../src/logic.js'); const reset = () => global.DB = L.fresh(); reset();
const find = n => DB.items.find(i => i.name === n);
(async () => {
  const an = L.of('anime'); assert.equal(an.length, 28); assert.equal(an.reduce((s, i) => s + i.seen, 0), 1210); assert.equal(Math.round(L.animeHours() + 12.5), 436);
  assert.equal(an.filter(i => i.status === 'Done').length, 13); assert.equal(DB.items.length, new Set(DB.items.map(i => i.list + i.name)).size);
  assert.deepEqual(L.nextEp(), { k: 'shippuden', e: 152 }); assert.equal(L.goal(), 175);
  const n = find('Naruto'); L.addTo(n, 1); assert.equal(n.seen, 265); assert.equal(L.nextEp().e, 153); assert.equal(n.status, 'On Going');
  L.addTo(n, 21); assert.equal(L.nextEp().e, 197, 'jumps the bad filler after the goal'); assert.equal(L.goal(), 0); L.mark('shippuden', [1], false); assert.equal(n.seen, 285);
  const s = find('Paper Tigers'); L.addTo(s, 1); assert.equal(s.status, 'On Going'); L.addTo(s, 50); assert.deepEqual([s.seen, s.status], [8, 'Done']);
  assert.equal(L.snap(9.2999), 9.3); assert.equal(L.snap(9.34), 9.3); assert.equal(L.snap(99), 10); for (let v = 10; v <= 100; v++) assert.equal(String(L.snap(v / 10)), String(v / 10));
  for (const k of ['shonen', 'romance']) { assert.equal(L.TOPICS[k].length, 10); for (const t of L.TOPICS[k]) assert(L.of('want', k).filter(t[1]).length, t[0]); }
  // online details: seasons in parts count once, unaired ones not at all
  const m = (format, status, episodes, english, next) => ({ format, status, episodes, title: { english }, nextAiringEpisode: next && { episode: next } });
  assert.deepEqual(L.seasonsOf([m('TV', 'FINISHED', 25, 'Show'), m('TV', 'FINISHED', 12, 'Show Season 2'), m('TV', 'FINISHED', 12, 'Show Season 2 Part 2'), m('MOVIE', 'FINISHED', 1, 'Show Movie'), m('TV', 'RELEASING', 24, 'Show Season 3', 6), m('TV', 'NOT_YET_RELEASED', 12, 'Show Season 4')]), { seasons: 3, total: 54, eps: [25, 24, 5].map(n => '0'.repeat(n)) });
  for (const [a, b] of [['Oct 2027', '2027-10'], ['october 2027', '2027-10'], ['2027', '2027'], ['', ''], ['abc 2027', null], ['soon', null]]) assert.equal(L.ymIn(a), b, a); assert.equal(L.when(L.ymIn('Mar 2028')), 'Mar 2028');
  // seasons: every title's season sizes agree with the user's own numbers
  reset(); const len = e => e.map(x => x.length), on = e => e.map(x => x.split('1').length - 1);
  for (const [id, z] of Object.entries(SEED.sizes)) { const i = DB.items.find(i => i.id === +id); assert.equal(z.reduce((a, b) => a + b), i.total, i.name); if (i.seasons) assert.equal(z.length, i.seasons, i.name); }
  for (const i of an.concat(L.of('want')).filter(i => !i.guide && !i.parts)) { const j = DB.items.find(x => x.id === i.id), e = L.epsOf(j); assert.equal(on(e).reduce((a, b) => a + b, 0), j.seen || 0, j.name); assert.equal(len(e).reduce((a, b) => a + b, 0), j.total || 0, j.name); if (j.seasons) assert.equal(e.length, j.seasons, j.name); }
  const nt = find('Nine Tides'); assert.deepEqual(on(L.epsOf(nt)), [27, 28, 9, 0]);
  let e = L.epsOf(nt); e[3] = '1' + e[3].slice(1); L.setEps(nt, e); assert.deepEqual([nt.seen, nt.total, nt.seasons], [65, 110, 4]); L.addTo(nt, 2); assert.deepEqual(on(L.epsOf(nt)), [27, 28, 9, 3], 'goes on after the last watched one');
  nt.seen = 65; assert.deepEqual(on(L.epsOf(nt)), [27, 28, 9, 1]); nt.total = 114; assert.equal(L.epsOf(nt)[3].length, 32); nt.seasons = 5; assert.equal(L.epsOf(nt).length, 5); nt.seasons = 4;
  nt.sNotes = { 1: 'a', 3: 'c' }; L.dropSeason(nt, 1); assert.deepEqual([nt.seasons, nt.sNotes, nt.seen, nt.total], [3, { 1: 'a', 2: 'c' }, 37, 86]);
  const pt = find('Paper Tigers'); L.setEps(pt, ['11111111']); assert.deepEqual([pt.status, pt.seen], ['Done', 8]); L.setEps(pt, ['11111111', '000']); assert.deepEqual([pt.total, pt.seasons, pt.seen], [11, 2, 8]);
  // the last gap is filled when nothing comes after it
  const cb = find('Cherry Lane Bakery'); L.setEps(cb, ['0' + '1'.repeat(24), '1'.repeat(12)]); L.addTo(cb, 1); assert.equal(cb.seen, 37); assert(!L.epsOf(cb).join('').includes('0'));
  // guides: packed types fit the seasons, blocks cover every episode once, the user's label wins, skipped ones are jumped over
  reset(); for (const [id, t] of Object.entries(SEED.types)) { const i = DB.items.find(i => i.id === +id); assert.deepEqual(t.map(x => x.length), SEED.sizes[id] || [i.total], i.name); assert(/^[cf.]*$/.test(t.join(''))); }
  const cover = (i, s) => L.blocks(i, s).flatMap(b => Array.from({ length: b.b - b.a + 1 }, (_, k) => b.a + k)), all = n => Array.from({ length: n }, (_, k) => k + 1);
  const bc = find('Storm Courier'); L.setEps(bc, ['1'.repeat(75), '0'.repeat(75)]); bc.gd = []; assert.deepEqual(cover(bc, 0), all(75)); assert.deepEqual(L.nextOf(bc), { s: 1, e: 1 }); assert.deepEqual(L.blocks(bc, 0).find(b => b.a === 41), { s: 0, a: 41, b: 45, t: 'f' });
  L.setBlock(bc, { s: 1, a: 1, b: 10, n: 'One', l: 'c' }); L.setBlock(bc, { s: 1, a: 4, b: 6, l: 'b' }); assert.deepEqual(cover(bc, 1), all(75)); assert.deepEqual(L.blocks(bc, 1).slice(0, 3).map(b => [b.a, b.b, b.n, b.l]), [[1, 3, 'One', 'c'], [4, 6, undefined, 'b'], [7, 10, 'One', 'c']]);
  L.addTo(bc, 4); assert.equal(bc.seen, 79); assert.equal(L.epsOf(bc)[1].slice(0, 8), '11100010', '4 to 6 are skipped'); assert.equal(bc.total, 150); L.addTo(bc, 500); assert.equal(bc.seen, 147, 'skipped ones stay not watched'); assert.equal(L.nextOf(bc), null);
  L.setBlock(bc, { s: 1, a: 4, b: 6 }); assert.equal(bc.gd.length, 2); assert.equal(L.nextOf(bc).e, 4); L.dropSeason(bc, 0); assert.deepEqual([bc.gd.map(b => b.s), L.typesOf(bc).length, L.typesOf(bc)[0].slice(0, 6), bc.seen], [[0, 0], 1, 'cccccc', 72]); assert.deepEqual(L.readBackup(JSON.stringify(DB)), JSON.parse(JSON.stringify(DB)));
  assert(L.wrong({ list: 'anime', name: 'storm courier' }) && L.wrong({ list: 'anime', name: 'x', total: 3, seen: 4 }) && L.wrong({ name: '' }) && !L.wrong(bc));
  // typing a number jumps over Skip; ticks that are already there never move
  reset(); { const b = find('Storm Courier'), s1 = () => L.epsOf(b)[1]; b.seen = 75; b.gd = []; L.setBlock(b, { s: 1, a: 4, b: 6, l: 'b' }); b.seen = 85; assert.equal(s1(), '1110001111111' + '0'.repeat(62)); assert.equal(L.most(b), 147);
    b.seen = 147; assert.equal(s1(), '111000' + '1'.repeat(69)); b.seen = 76; assert.equal(s1().indexOf('0'), 1); assert.equal(on(L.epsOf(b)).reduce((x, y) => x + y), 76);
    b.seen = 150; assert(!s1().includes('0'), 'nothing else left: no endless loop'); b.seen = 77; const was = s1(); L.setBlock(b, { s: 0, a: 1, b: 9, l: 'b' }); assert.equal(s1(), was); assert(!L.epsOf(b)[0].includes('0'), 'watched ones stay ticked when labelled Skip'); assert.equal(L.most(b), 147);
    assert.equal(L.most(find('The Endless Trail')), Infinity);
    const old = JSON.parse(JSON.stringify(DB)); delete old.v51; const o = old.items.find(i => i.name === 'Storm Courier'); o.seen = 80; delete o.eps; const n = L.readBackup(JSON.stringify(old)).items.find(i => i.id === o.id); assert.equal(L.epsOf(n)[1].slice(0, 7), '1111100', 'a 4.0 list keeps its ticks'); }
  // To Watch and Watched, both ways, with nothing lost
  reset(); { const v = find('Orbit Breakers'), w0 = L.of('want').length; L.toWatched(v); assert.deepEqual([v.list, v.status, v.seen, L.of('want').length], ['anime', 'On Going', 0, w0 - 1]); L.addTo(v, 5); v.rating = 9; v.movies = 2; const h = L.animeHours(); L.toWant(v); assert.deepEqual([v.list, v.status, v.seen, v.rating], ['want', undefined, 5, 9]); assert(L.animeHours() < h); L.toWatched(v); assert.deepEqual([v.seen, v.rating, v.movies, L.epsOf(v).join('').indexOf('0')], [5, 9, 2, 5]); const f = L.of('want').find(i => i.movie); L.toWatched(f); assert.deepEqual([f.status, f.movies], ['Done', 1]); }
  // totals, Time Spent, and the guides in the Excel file; bringing it back changes nothing
  reset(); { assert.equal(L.totals(L.of('anime')).seen, 1210); assert.equal(L.timeRows().find(r => r[0] === 'Total hours')[1], 436);
    const b = find('Storm Courier'); b.gd = []; L.setBlock(b, { s: 1, a: 4, b: 6, l: 'b', n: 'Extra' }); const c = { ...JSON.parse(JSON.stringify(b)), id: 999, name: 'Storm Courier: [Very/Long] Name One' }, d = { ...c, id: 998, name: 'Storm Courier: [Very/Long] Name Two' }; DB.items.push(c, d);
    const T = L.exportTabs(), names = T.map(t => t[0]); assert.equal(new Set(names.map(n => n.toLowerCase())).size, names.length); assert(names.every(n => n.length <= 31 && !/[\\/?*[\]:]/.test(n)), names.join()); const back = await L.readXlsx(L.xlsx(T)), g = back.find(t => t[0] === 'Storm Courier guide')[1]; assert.equal(g.length, 151); assert.deepEqual(Array.from(g[79]).slice(0, 4), [2, 4, 'Extra', 'Skip']);
    const s = back[0][1], sl = L.of('anime', 'shonen'), t = L.totals(sl); assert.deepEqual([s[0][1], s[0][4], s[0][5], s[0][6], s[1][1]], ['Total', t.total, t.seen, t.left, 'Anime Names']); const p = L.planImport(back); assert.deepEqual([p.add, p.edit], [[], []]);
    fs.writeFileSync(path.join(__dirname, '../dist/test-guides.xlsx'), L.xlsx(T)); }
  // Excel in: Skip stays out of a typed number, and a title made of parts keeps its own count
  reset(); { const b = find('Storm Courier'); b.seen = 75; b.gd = []; L.setBlock(b, { s: 1, a: 4, b: 6, l: 'b' }); const m = find('Lantern Chronicles'), T = L.exportTabs(); T[0][2].find(r => r[1] === 'Storm Courier')[5] = 150; T[3][2].find(r => r[1] === m.name)[4] = m.total + ' + Movies'; const p = L.planImport(await L.readXlsx(L.xlsx(T))); assert.deepEqual([p.add, p.edit.map(e => [e.name, e.to])], [[], [['Storm Courier', { seen: 147 }]]]); }
  // a list from 2.0 gets the new settings, nothing else moves
  reset(); const v2 = JSON.parse(JSON.stringify(DB)); delete v2.set.places; const up = L.readBackup(JSON.stringify(v2)); assert.deepEqual(up.set.places, ['Crunchyroll', 'Netflix']); assert.deepEqual(up.items, v2.items);
  // Excel out and back in: an untouched copy changes nothing, an edited one brings exactly the edits
  reset(); const bytes = L.xlsx(L.exportTabs()); fs.writeFileSync(path.join(__dirname, '../dist/test.xlsx'), bytes);
  let p = L.planImport(await L.readXlsx(bytes)); assert.deepEqual([p.add, p.edit], [[], []]);
  find('Storm Courier').seen = 130; find('Storm Courier').rating = 9.7; find('Storm Courier').where = 'Netflix'; find('Second Serve').name = 'New "one" <&>'; const b2 = L.xlsx(L.exportTabs()); reset();
  p = L.planImport(await L.readXlsx(b2)); assert.deepEqual([p.add.map(a => a.name), p.edit.map(e => e.to)], [['New "one" <&>'], [{ rating: 9.7, seen: 130, where: 'Netflix' }]]); L.applyImport(p); assert.equal(find('Storm Courier').seen, 130); assert(find('New "one" <&>').id > 57);
  // an empty list still counts, saves and loads
  reset(); L.empty_(); assert.deepEqual([DB.items.map(i => [i.name, i.seen, i.status]), L.animeHours(), L.nextEp()], [[['Naruto', 0, 'About To']], 0, { k: 'naruto', e: 1 }]); assert(L.readBackup(JSON.stringify(DB))); reset();
  // 5.2: one title in one list only. Watched wins, keeps its number and takes over what only To Watch knew
  reset(); { const w = find('Orbit Breakers'), id = w.id, n = DB.items.length; let k = L.put({ list: 'anime', kind: 'shonen', name: ' orbit breakers!', status: 'Done', seen: 24, total: 24, rating: 9 }); assert.deepEqual([k.id, k.list, k.status, k.seen, k.genre, DB.items.length, L.of('want').some(i => i.id === id)], [id, 'anime', 'Done', 24, w.genre, n, false]);
    k = L.put({ list: 'want', kind: 'shonen', name: 'Storm Courier', vibe: 'Loud' }); assert.deepEqual([k.list, k.vibe, k.seen, DB.items.length], ['anime', 'Loud', 120, n]);
    const l = find('Zero Gravity Kitchen'), v = L.of('want', 'romance').find(i => i.genre && !i.movie); k = L.put({ ...l, name: v.name }); assert.deepEqual([k.id, k.genre, DB.items.length, DB.items.filter(i => i.name === v.name).length], [l.id, v.genre, n - 1, 1]);
    const m = L.of('want', 'shonen')[0]; k = L.put({ ...m, name: 'Storm Courier' }); assert.deepEqual([k.name, k.list, DB.items.length], ['Storm Courier', 'anime', n - 2]); assert(!L.twin({ list: 'drama', name: 'Storm Courier' }));
    const p = L.of('want', 'shonen')[1], c = DB.items.length; L.applyImport({ edit: [], add: [{ list: 'anime', kind: 'shonen', name: p.name, status: 'On Going', seen: 3 }] }); assert.deepEqual([DB.items.length, find(p.name).list, find(p.name).seen, find(p.name).id], [c, 'anime', 3, p.id], 'a Watched row from Excel takes the To Watch one over'); }
  // 5.2: new seasons are found by the release list, never by counting, and Add leaves the watched number alone
  reset(); { const N = (n, y, status, episodes, x = {}) => ({ format: 'TV', status, episodes, title: { english: n }, startDate: { year: y, month: 1 }, ...x }), l = find('Zero Gravity Kitchen'); l.rel = [{ n: 'A', s: 'Finished', a: '2020-01' }, { n: 'A 2', s: 'Coming', a: '' }]; delete l.newS;
    const nodes = [N('A', 2020, 'FINISHED', 8), N('A 2', 2026, 'RELEASING', 12, { nextAiringEpisode: { episode: 4 } }), N('A 3', 2028, 'NOT_YET_RELEASED', 12)], was = [l.seen, l.total, l.seasons]; let f = L.newSeasons(l, nodes); assert.deepEqual(f.map(x => [x.n, x.eps]), [['A 2', 12]]);
    L.newRel(l, nodes, f); assert.deepEqual(l.rel.map(r => r.s), ['Finished', 'Coming', 'Coming']); assert.equal(L.newSeasons(l, nodes).length, 1, 'closed without an answer: asked again'); assert.deepEqual([l.seen, l.total, l.seasons], was);
    const copy = JSON.stringify(DB); L.answerSeason(l, f[0], false); assert.deepEqual([l.total, L.newSeasons(l, nodes).length, L.isNew(l)], [was[1], 0, false], 'Skip is remembered'); DB = JSON.parse(copy); const j = find('Zero Gravity Kitchen'); L.answerSeason(j, f[0], true); assert.deepEqual([j.seen, j.total, j.seasons, L.isNew(j), L.newSeasons(j, nodes).length], [was[0], was[1] + 12, 2, true, 0]); L.addTo(j, 12); assert(!L.isNew(j));
    const bc = find('Storm Courier'); assert.deepEqual(L.newSeasons(bc, bc.rel.filter(r => !r.m).map(r => ({ format: 'TV', status: { Finished: 'FINISHED', 'Airing now': 'RELEASING', Coming: 'NOT_YET_RELEASED' }[r.s], episodes: 13, title: { english: r.n }, startDate: { year: +r.a.slice(0, 4) || null, month: +r.a.slice(5) || null } }))), [], 'counted differently is not new'); }
  // a list edited in 4.0 comes through unchanged, whatever was done to it
  reset(); { const d = JSON.parse(JSON.stringify(DB)); delete d.v51; d.items[3].rating = 7.7; d.items[5].name = 'Edited'; d.items.pop(); assert.deepEqual(L.readBackup(JSON.stringify(d)), { ...d, v51: 1 }); }
  // backups
  const t = JSON.stringify(DB), back = L.readBackup(t); assert.deepEqual(back, JSON.parse(t)); for (const bad of ['', '{}', 'x', '{"v":1,"items":[]}', t.slice(0, -5), t.replace(/"seen":"[01]+"/, '"seen":"1"')]) assert.equal(L.readBackup(bad), null);
  await assert.rejects(L.readXlsx(new Uint8Array(50)));
  for (const f of process.argv.slice(2)) { reset(); const p = L.planImport(await L.readXlsx(new Uint8Array(fs.readFileSync(f)))); console.log(path.basename(f), '| new:', p.add.map(a => a.name), '| changes:', p.edit.map(e => [e.name, e.from, e.to]), '| not lists:', p.stray); }
  console.log('logic ok');
})().catch(e => { console.error(e); process.exit(1); });
