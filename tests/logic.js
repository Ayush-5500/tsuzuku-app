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
  assert.deepEqual(L.seasonsOf([m('TV', 'FINISHED', 25, 'Show'), m('TV', 'FINISHED', 12, 'Show Season 2'), m('TV', 'FINISHED', 12, 'Show Season 2 Part 2'), m('MOVIE', 'FINISHED', 1, 'Show Movie'), m('TV', 'RELEASING', 24, 'Show Season 3', 6), m('TV', 'NOT_YET_RELEASED', 12, 'Show Season 4')]), { seasons: 3, total: 54 });
  for (const [a, b] of [['Oct 2027', '2027-10'], ['october 2027', '2027-10'], ['2027', '2027'], ['', ''], ['abc 2027', null], ['soon', null]]) assert.equal(L.ymIn(a), b, a); assert.equal(L.when(L.ymIn('Mar 2028')), 'Mar 2028');
  // Excel out and back in: an untouched copy changes nothing, an edited one brings exactly the edits
  reset(); const bytes = L.xlsx(L.exportTabs()); fs.writeFileSync(path.join(__dirname, '../dist/test.xlsx'), bytes);
  let p = L.planImport(await L.readXlsx(bytes)); assert.deepEqual([p.add, p.edit], [[], []]);
  find('Storm Courier').seen = 130; find('Storm Courier').rating = 9.7; find('Second Serve').name = 'New "one" <&>'; const b2 = L.xlsx(L.exportTabs()); reset();
  p = L.planImport(await L.readXlsx(b2)); assert.deepEqual([p.add.map(a => a.name), p.edit.map(e => e.to)], [['New "one" <&>'], [{ rating: 9.7, seen: 130 }]]); L.applyImport(p); assert.equal(find('Storm Courier').seen, 130); assert(find('New "one" <&>').id > 57);
  // an empty list still counts, saves and loads
  reset(); L.empty_(); assert.deepEqual([DB.items.map(i => [i.name, i.seen, i.status]), L.animeHours(), L.nextEp()], [[['Naruto', 0, 'About To']], 0, { k: 'naruto', e: 1 }]); assert(L.readBackup(JSON.stringify(DB))); reset();
  // backups
  const t = JSON.stringify(DB), back = L.readBackup(t); assert.deepEqual(back, JSON.parse(t)); for (const bad of ['', '{}', 'x', '{"v":1,"items":[]}', t.slice(0, -5), t.replace(/"seen":"[01]+"/, '"seen":"1"')]) assert.equal(L.readBackup(bad), null);
  await assert.rejects(L.readXlsx(new Uint8Array(50)));
  for (const f of process.argv.slice(2)) { reset(); const p = L.planImport(await L.readXlsx(new Uint8Array(fs.readFileSync(f)))); console.log(path.basename(f), '| new:', p.add.map(a => a.name), '| changes:', p.edit.map(e => [e.name, e.from, e.to]), '| not lists:', p.stray); }
  console.log('logic ok');
})().catch(e => { console.error(e); process.exit(1); });
