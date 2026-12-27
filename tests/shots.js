// node tests/shots.js <folder>   one picture of every page
const { wait, adb, sh, js, open, stop, shot, APK, PKG } = require('./lib.js'), dir = process.argv[2];
(async () => {
  sh('pm uninstall ' + PKG); adb('install', APK); console.log('open ms', await open());
  const P = [['01-home', ''], ['02-home-dramas', `scrollTo(0,document.querySelector('#dramas').offsetTop*parseFloat(getComputedStyle(document.body).zoom||1)-40)`], ['03-watched', `pickTab('Watched')`], ['03b-romance', `S.watched=1;render(1)`], ['04-item', `A.show(14)`], ['04b-seasons', `back();A.show(18)`], ['04d-episodes', `back();A.show(3);A.season('3,2');document.querySelector('.sn').scrollIntoView({block:'center'})`], ['04c-long', `back();A.show(23)`], ['05-edit', `back();A.edit(14)`], ['06-want', `back();pickTab('To Watch')`], ['06b-filter', `A.filter()`], ['06c-want-item', `shut();A.show(29)`], ['06d-parts', `back();A.show(44)`], ['07-dramas', `pickTab('Dramas')`], ['07b-start', `A.start(48)`], ['08a-reading', `shut();pickTab('Manga')`], ['08b-done', `S.manga=1;render(1)`], ['08c-toread', `S.manga=2;render(1)`], ['09-naruto', `pickTab('Home');A.naruto()`], ['09b-label', `A.label(12)`], ['10-settings', `shut();pickTab('Settings')`], ['10b-settings2', `scrollTo(0,900)`], ['10c-choose', `A.set('accent')`]];
  for (const [n, e] of P) { if (e) await js(e + ';0'); await wait(1300); shot(dir, n); }
  stop(); console.log(sh('logcat -d *:E').split('\n').filter(l => /tsuzuku|chromium/i.test(l)).slice(-5).join('\n'));
})().catch(e => { console.error(e.message); process.exit(1); });
