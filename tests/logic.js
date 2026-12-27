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
  // a list from 2.0 gets the new settings, nothing else moves
  reset(); const v2 = JSON.parse(JSON.stringify(DB)); delete v2.set.places; const up = L.readBackup(JSON.stringify(v2)); assert.deepEqual(up.set.places, ['Crunchyroll', 'Netflix']); assert.deepEqual(up.items, v2.items);
  // Excel out and back in: an untouched copy changes nothing, an edited one brings exactly the edits
  reset(); const bytes = L.xlsx(L.exportTabs()); fs.writeFileSync(path.join(__dirname, '../dist/test.xlsx'), bytes);
  let p = L.planImport(await L.readXlsx(bytes)); assert.deepEqual([p.add, p.edit], [[], []]);
  find('Storm Courier').seen = 130; find('Storm Courier').rating = 9.7; find('Storm Courier').where = 'Netflix'; find('Second Serve').name = 'New "one" <&>'; const b2 = L.xlsx(L.exportTabs()); reset();
  p = L.planImport(await L.readXlsx(b2)); assert.deepEqual([p.add.map(a => a.name), p.edit.map(e => e.to)], [['New "one" <&>'], [{ rating: 9.7, seen: 130, where: 'Netflix' }]]); L.applyImport(p); assert.equal(find('Storm Courier').seen, 130); assert(find('New "one" <&>').id > 57);
  // an empty list still counts, saves and loads
  reset(); L.empty_(); assert.deepEqual([DB.items.map(i => [i.name, i.seen, i.status]), L.animeHours(), L.nextEp()], [[['Naruto', 0, 'About To']], 0, { k: 'naruto', e: 1 }]); assert(L.readBackup(JSON.stringify(DB))); reset();
  // backups
  const t = JSON.stringify(DB), back = L.readBackup(t); assert.deepEqual(back, JSON.parse(t)); for (const bad of ['', '{}', 'x', '{"v":1,"items":[]}', t.slice(0, -5), t.replace(/"seen":"[01]+"/, '"seen":"1"')]) assert.equal(L.readBackup(bad), null);
  await assert.rejects(L.readXlsx(new Uint8Array(50)));
  for (const f of process.argv.slice(2)) { reset(); const p = L.planImport(await L.readXlsx(new Uint8Array(fs.readFileSync(f)))); console.log(path.basename(f), '| new:', p.add.map(a => a.name), '| changes:', p.edit.map(e => [e.name, e.from, e.to]), '| not lists:', p.stray); }
  console.log('logic ok');
})().catch(e => { console.error(e); process.exit(1); });
