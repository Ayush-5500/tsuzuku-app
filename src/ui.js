// The screens. "data-a" on anything tappable names a function in A; every change goes through act(), so all of them can be undone.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const P = { Home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', Watched: 'M4 12.5l5 5L20 6.5', 'To Watch': 'M6 3h12v18l-6-4.5L6 21z', Dramas: 'M3 6h18v12H3zM9 21h6', Manga: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14', Settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', save: 'M12 4v11M7 10l5 5 5-5M4 20h16', up: 'M12 20V9M7 14l5-5 5 5M4 4h16', sheet: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16', clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 3', film: 'M4 5h16v14H4zM8 5v14M16 5v14', pic: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', drop: 'M12 3s7 7 7 11a7 7 0 01-14 0c0-4 7-11 7-11z', text: 'M4 6h16M12 6v13', sort: 'M7 4v16M4 17l3 3 3-3M13 6h8M13 12h6M13 18h4', back: 'M15 5l-7 7 7 7', turn: 'M8 3h8v18H8zM3 8a5 5 0 012-4M21 16a5 5 0 01-2 4', edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', star: 'M12 4l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z', plus: 'M12 5v14M5 12h14', paint: 'M4 4h13v6H4zM17 7h3v5h-9v3M10 15h2v6h-2z', books: 'M4 4h4v16H4zM10 7h4v13h-4zM16 5h4v15h-4z' };
const svg = k => `<svg class=i viewBox="0 0 24 24" aria-hidden=true><path d="${P[k]}"/></svg>`;
const SC = { Done: 'done', 'On Going': 'going', 'On Hold': 'hold', Dropped: 'drop', 'About To': 'about', Reading: 'going', 'To Read': 'about', Finished: 'done', 'Airing now': 'going', Coming: 'about', Cancelled: 'drop', 'On a break': 'hold' };
const pc = s => `--pc:var(--${SC[s] || 'about'})`, pill = (s, f) => `<span class="pill ${f ? 'f' : ''}" style="${pc(s)}">${esc(s)}</span>`;
const initials = n => esc(n.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase());
const I = (i, w, h, x = '') => { const st = `${w ? `width:${w}px;height:${h}px;` : ''}${x}`; return i.img ? `<img src="${esc(i.img)}" alt="" style="${st}">` : `<div class=noimg style="${st}">${initials(i.name)}</div>`; };
const bar = (a, b, id) => `<div class=bar><i data-c="b${id}" style="--v:${b ? Math.min(100, 100 * a / b) : 0}%"></i></div>`;
const btn = (t, a, v = '', c = '', x = '') => `<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}" style="${x}">${t}</button>`;
const seg = (id, names, k, x = '') => `<div class="sl seg" data-pick="${id}" data-c="s${id}" style="--n:${names.length};--v:${k};${x}"><span class=drop></span>${names.map((n, j) => `<button class="o ${j === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const step = (k, v, ph = '0') => `<div class=step data-k="${k}"><u data-st=-1>−</u><input inputmode=decimal aria-label="${k}" value="${v ?? ''}" placeholder="${ph}"><u data-st=1>+</u></div>`;
const word = i => i.list === 'manga' ? 'chapters' : 'episodes', hrs = h => (h >= 100 ? nf(h) : n1(h)) + ' hrs';
const pen = document.createElement('canvas').getContext('2d');
/** The font size at which the longest word of a name fits in the room (px), so no word is ever cut in two. */
const fit = (n, room, px) => { pen.font = '800 100px G'; const w = Math.max(...String(n).split(/\s+/).map(x => pen.measureText(x[0] ? x[0].toUpperCase() + x.slice(1) : '').width)) / 100; return Math.max(11, Math.min(n.length > 34 ? px * .86 : px, Math.floor(room / w * 10) / 10)); };
const wide = () => innerWidth / ({ small: .92, large: 1.12 }[DB.set.text] || 1) - 32; // the page without its side margins

let DB, tab = 'Home', stack = [], S = { watched: 0, status: 'All', want: 0, topics: [], dramas: 0, dlist: 0, manga: 0, naruto: 1, sheet: 0 }, D = null, undoTo = null, popId = null;
const item = id => DB.items.find(i => i.id === +id), top_ = () => stack.at(-1);

function store() { const ok = Phone.keep('db', JSON.stringify(DB)); if (!ok) toast('The phone could not save this. Free some space.'); return ok; }
function act(msg, fn) { undoTo = JSON.stringify(DB); fn(); store(); render(); if (msg) toast(msg, true); }

// ---- pages
const V = {
  Home() {
    const s = DB.set, h = animeHours() + s.movieHours, sh = animeHours('shonen'), ro = animeHours('romance'), an = of('anime'), go = an.filter(i => i.status === 'On Going' && !i.guide).slice(0, 4);
    return `<section class=home>${head('Time spent on anime', h)}${s.shelf ? shelf(an, i => i.seen, 14) : ''}
      ${st3([nf(sum(an, i => i.seen)), 'episodes watched'], [an.filter(i => i.status === 'Done').length, 'anime finished'], [an.length, 'in your list'])}
      ${s.split ? `<div class=card style="margin-top:9px;padding:11px 14px"><div class=split><i style="flex:${sh};background:#5ccbff"></i><i style="flex:${ro};background:#ff7d86"></i><i style="flex:${s.movieHours};background:#ffcb2e"></i></div><div class="r b s" style="margin-top:8px;font-weight:600;gap:4px"><span><b style="color:#5ccbff">${hrs(sh)}</b> shonen</span><span><b style="color:#ff8f97">${hrs(ro)}</b> romance</span><span><b style="color:#ffcb2e">${n1(s.movieHours)} hrs</b> movies</span></div></div>` : ''}
      ${go.length ? '<h2 style="margin:13px 0 8px">Keep watching</h2>' + go.map(keep).join('') : ''}${s.guide && an.some(i => i.guide) ? narCard() : ''}</section>${peek.open && !s.hideDramas ? homeDramas() : ''}`;
  },
  Watched() {
    const kind = ['shonen', 'romance'][S.watched], all = of('anime', kind), n = k => all.filter(i => i.status === k).length, list = sorted(S.status === 'All' ? all : all.filter(i => i.status === S.status));
    return `<div class="r b"><h1>Watched</h1>${btn('Add anime', 'add', 'anime')}</div>${seg('watched', ['Shonen ' + of('anime', 'shonen').length, 'Romance ' + of('anime', 'romance').length], S.watched)}
      <div class=fl>${['All', ...STAT].map(k => `<button class="${S.status === k ? 'on' : ''}" data-a=status data-v="${k}" style="${pc(k)}">${k === 'All' ? '' : '<i class=dot></i>'}${k} ${k === 'All' ? all.length : n(k)}</button>`).join('')}</div>
      <div class=hd><span>Poster</span><span>Anime name</span><span>Status, episodes</span></div><div>${list.map(line).join('') || empty(`No ${S.status} anime here.`)}</div>`;
  },
  'To Watch'() {
    const kind = ['shonen', 'romance'][S.want], T = TOPICS[kind].filter(t => S.topics.includes(t[0])), list = of('want', kind).filter(i => !T.length || T.some(t => t[1](i)));
    return `<div class="r b"><h1>To Watch</h1><div class=r style="gap:8px">${btn('Filter' + (T.length ? ' ' + T.length : ''), 'filter', '', 'q')}${btn('Add', 'add', 'want')}</div></div>${seg('want', ['Shonen ' + of('want', 'shonen').length, 'Romance ' + of('want', 'romance').length], S.want)}<div style="height:12px"></div><div>${list.map(wantCard).join('') || empty('Nothing matches this filter.')}</div>`;
  },
  Dramas() {
    const all = of('drama', 'kc'[S.dramas]), l = DLIST.map(([n, st]) => [n, all.filter(i => st.includes(i.status))]).filter((x, k) => k < 3 || x[1].length); S.dlist = Math.min(S.dlist, l.length - 1);
    return `<div class="r b"><h1>Dramas</h1>${btn('Add drama', 'add', 'drama')}</div>${seg('dramas', ['K-drama ' + of('drama', 'k').length, 'C-drama ' + of('drama', 'c').length], S.dramas)}${seg('dlist', l.map(x => `${x[0]} ${x[1].length}`), S.dlist).replace('sl seg', 'sl seg' + (l.length > 3 ? ' four' : ''))}<div style="height:14px"></div><div>${l[S.dlist][1].map(line).join('') || empty(`Nothing in ${l[S.dlist][0]}.`)}</div>`;
  },
  Manga() {
    const all = of('manga'), k = MSTAT[S.manga], list = all.filter(i => i.status === k);
    return `<div class="r b"><h1>Manga</h1>${btn('Add manga', 'add', 'manga')}</div>${seg('manga', MSTAT.map(m => `${m} ${all.filter(i => i.status === m).length}`), S.manga, pc(k))}<div style="height:14px"></div>${k === 'Done' ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${list.map(i => `<button class=press data-a=show data-v=${i.id}><div style="position:relative">${I(i, 0, 0, 'width:100%;aspect-ratio:2/3;border-radius:20px')}<span style="position:absolute;right:9px;top:9px">${pill('Done', 1)}</span></div><div style="font:800 20px/1.12 G;margin-top:9px">${esc(i.name)}</div><div class=mu style="margin-top:3px"><b style="color:#fff">${i.seen ?? 'Not set'}</b>${i.seen ? ' chapters read' : ''}</div></button>`).join('')}</div>` : `<div>${list.map(k === 'Reading' ? readCard : toRead).join('')}</div>`}${list.length ? '' : empty(`Nothing in ${k}.`)}`;
  },
  Settings: () => settings(),
  item: () => detail(item(top_().id)), edit: () => editPage(), naruto: () => narutoPage(), guide: () => guidePage(item(top_().id)), chapters: () => chapterPage(item(top_().id)), sheets: () => sheetsPage()
};
const DLIST = [['Watching', ['On Going']], ['Watched', ['Done']], ['About To', ['About To']], ['Paused', ['On Hold', 'Dropped']]], dramaTab = s => S.dlist = DLIST.findIndex(x => x[1].includes(s));
const empty = t => `<div class="card empty mu">${t}</div>`;
const st3 = (...a) => `<div class=st3>${a.map(x => `<div class=card><div class="num ${x[2] || ''}">${x[0]}</div><div class="s mu">${x[1]}</div></div>`).join('')}</div>`;
const head = (t, h) => { const d = DB.set.unit === 'days'; return `<div class=mu>${t}</div><div class=r style="align-items:baseline;gap:9px"><h1 style="font-size:56px">${d ? n1(h / 24) : nf(h)}</h1><h1 style="font-size:28px">${d ? 'days' : 'hours'}</h1><div class=mu style="margin-left:auto;font-weight:700">${d ? (h >= 100 ? nf(h) : n1(h)) + ' hours' : n1(h / 24) + ' days'}</div></div>`; };
function shelf(list, size, max) {
  const l = list.filter(i => size(i) > 0 && i.img).sort((a, b) => size(b) - size(a)).slice(0, max).sort((a, b) => a.id - b.id), h = i => [...i.name].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 27, big = Math.max(...l.map(size)), few = l.length < 8;
  if (!l.length) return '';
  const name = n => n.split(/ ?:/)[0].split(' ').reduce((a, w) => (a + ' ' + w).trim().length <= 14 ? (a + ' ' + w).trim() : a, '') || n.slice(0, 13);
  return `<div class=shelf>${l.map((i, k) => `<button data-a=show data-v=${i.id} aria-label="${esc(i.name)}" style="--k:${k};flex:${few ? size(i) + big / 4 : Math.max(20, Math.sqrt(size(i)) * 2)};height:${few ? 72 + 27 * size(i) / big : 72 + h(i)}%;background-image:url('${esc(i.img)}')"><b style="${few ? 'font-size:13px' : ''}">${esc(name(i.name))}</b></button>`).join('')}</div>`;
}
const frac = i => `<b data-n=${i.id} style="color:#fff;display:inline-block">${i.seen ?? 0}</b> of ${i.total || '?'} ${word(i)}`;
const keep = i => `<div class="card r" style="padding:9px;margin-bottom:8px"><button class="r g press" data-a=show data-v=${i.id}>${I(i, 58, 74)}<div class=g><div style="font:800 ${fit(i.name, wide() - 192, 20)}px/1.1 G">${esc(i.name)}</div><div class=mu style="margin:3px 0 7px">${frac(i)}</div>${bar(i.seen, i.total, i.id)}</div></button>${btn('+ Add', 'plus', i.id + ',' + DB.set.addBy)}</div>`;
const narCard = () => { const x = nextEp(), g = goal(x), i = DB.items.find(i => i.guide); return `<button class="card nar press" data-a=naruto>${I(i, 58, 58)}<div class=g><div style="font:800 20px G">Naruto episode guide</div><div style="font-weight:600">${x ? `Next: ${x.k === 'naruto' ? 'Naruto' : 'Shippuden'} ${x.e}${g ? ' · Goal ' + g : ''}` : 'All watched'}</div></div></button>`; };
function homeDramas() {
  const all = of('drama'), go = all.filter(i => i.status === 'On Going'), nx = all.find(i => i.status === 'About To'), k = dramaHours('k'), c = dramaHours('c'), min = i => i.seen * (i.min || DB.set.dramaMin);
  const big = (i, h) => `<div class=big style="margin-bottom:10px;background-image:url('${esc(i.img || '')}')" data-a=show data-v=${i.id}><div class=gl>${h}</div></div>`;
  return `<section id=dramas>${head('Time spent on dramas', k + c)}${DB.set.shelf ? shelf(all, min, 8) : ''}${st3([nf(sum(all, i => i.seen)), 'episodes watched'], [all.filter(i => i.status === 'Done').length, 'dramas finished'], [all.filter(i => i.status === 'About To').length, 'to watch'])}
    ${DB.set.split ? `<div class=card style="margin-top:9px;padding:11px 14px"><div class=split><i style="flex:${k || .001};background:#5ccbff"></i>${c ? `<i style="flex:${c};background:#ff8f97"></i>` : ''}</div><div class="r b s" style="margin-top:8px;font-weight:600"><span><b style="color:#5ccbff">${n1(k)} hrs</b> K-drama</span><span><b style="color:#ff8f97">${n1(c)} hrs</b> C-drama</span></div></div>` : ''}
    ${go.length ? '<h2>Continue watching</h2>' + go.map(i => big(i, `<div class=r><div class=g><div style="font:800 22px/1.1 G">${esc(i.name)}</div><div style="margin:3px 0 7px">${frac(i)}</div>${bar(i.seen, i.total, i.id)}</div>${btn('+ Add', 'plus', i.id + ',' + DB.set.addBy)}</div>`)).join('') : nx ? '<h2>Next drama</h2>' + big(nx, `<div class="r b"><div class=g><div style="font:800 22px/1.1 G">${esc(nx.name)}</div><div>${nx.total ? nx.total + ' episodes' : nx.kind === 'k' ? 'K-drama' : 'C-drama'}</div></div>${btn('Start', 'start', nx.id)}</div>`) : ''}</section>`;
}
const NEWS = '<span class="pill f" style="--pc:255 203 46;font-size:11.5px;margin-top:5px">New season</span>';
const stars = i => i.rating ? `<b class=gold>★ ${i.rating}</b>` : i.list === 'drama' ? '<span class=mu>★ 0</span>' : '<span class=mu>Not rated</span>';
const line = i => `<div role=button class=w data-a=show data-v=${i.id} style="${pc(i.status)}">${I(i)}<div class=n style="font-size:${fit(i.name, wide() - (innerWidth > 380 ? 218 : 200), 20)}px">${esc(i.name)}${i.note === 'P' ? '<div class="s mu" style="font-family:F;margin-top:4px">Pending</div>' : ''}${isNew(i) ? `<div>${NEWS}</div>` : ''}</div><div class="d ${i.list === 'drama' && i.status === 'About To' ? '' : 'mid'}">${pill(i.status)}${i.list === 'drama' && i.status === 'About To' ? `<div class="s mu" style="margin-top:6px">${i.total ? i.total + ' episodes' : ''}</div>${btn('Start', 'start', i.id)}` : `${stars(i)}<div class=e>${i.seen || 0}<span class=mu style="font-size:14px"> / ${i.total || '?'}</span>${i.seasons && DB.set.seasons ? `<div class="s mu">${i.seasons} season${i.seasons > 1 ? 's' : ''}</div>` : ''}</div>`}</div></div>`;
const wantCard = i => `<div role=button class="card press" data-a=show data-v=${i.id} style="padding:10px;margin-bottom:10px;border-radius:24px;content-visibility:auto;contain-intrinsic-size:auto 170px"><div style="display:grid;grid-template-columns:72px minmax(0,1fr) 108px;gap:11px;align-items:center">${I(i, 72, 102)}<div style="font:800 ${fit(i.name, wide() - 226, 20)}px/1.12 G">${esc(i.name)}</div><div class=ctr style="background:#ffffff14;border:1px solid #ffffff26;border-radius:16px;padding:9px 6px"><div style="font:800 25px/1 G">${i.movie ? 'Movie' : i.total || '?'}</div>${i.movie ? '' : '<div class="s mu">episodes</div>'}${i.genre || i.vibe || i.parts ? `<div style="height:1px;background:#ffffff2b;margin:7px 4px"></div><div style="font:600 12.5px/1.2 F">${esc(i.parts ? i.parts.length + ' parts' : i.genre)}</div><div style="font:700 12.5px/1.2 F;color:#ffa3a8;margin-top:4px">${esc(i.vibe)}</div>` : ''}</div></div>${i.story ? `<div class="s raw" style="margin:10px 3px 2px;color:#e0e8ef">${esc(i.story)}</div>` : ''}</div>`;
const outNow = i => i.total ? i.total + (i.release === 'Finished' ? ', finished' : ' out so far') : 'Not known';
const readCard = i => `<div class=card style="padding:12px;margin-bottom:12px;border-radius:26px"><div class=r style="gap:14px;align-items:stretch"><button class=press data-a=show data-v=${i.id}>${I(i, 128, 186, 'border-radius:18px')}</button><div class=g style="display:flex;flex-direction:column">${i.name.length < 14 ? `<div class="r b"><div style="font:800 22px G">${esc(i.name)}</div>${pill('Reading', 1)}</div>` : `<div style="font:800 21px/1.12 G">${esc(i.name)}</div><div style="margin-top:8px">${pill('Reading', 1)}</div>`}<div style="margin-top:auto"><div class="r b s" style="margin-bottom:7px"><span class=mu>Chapters</span><b>${outNow(i)}</b></div>${bar(i.seen || 0, i.total, i.id)}<div class="s mu" style="margin-top:10px">You're on</div><div class=num><span data-n=${i.id} style="display:inline-block">${i.seen ?? 'Not set'}</span></div></div></div></div><div class=r style="margin-top:12px;gap:8px">${btn('+1', 'plus', i.id + ',1', 'q')}${btn('+5', 'plus', i.id + ',5', 'q')}${btn('Set my chapter', 'chapter', i.id, 'g')}</div></div>`;
const toRead = i => `<div class="card r" style="padding:11px;margin-bottom:11px;border-radius:24px"><button class=press data-a=show data-v=${i.id}>${I(i, 82, 118, 'border-radius:15px')}</button><div class=g><div style="font:800 ${fit(i.name, wide() - 120, 20)}px/1.12 G">${esc(i.name)}</div><div class=mu style="margin:7px 0"><b style="font:800 22px G;color:#fff">${i.seen || 0}</b> of ${i.total || '?'} chapters</div>${bar(i.seen || 0, i.total, i.id)}<div class="r b" style="margin-top:9px"><span class="s mu">${esc(i.release || '')}</span>${btn(i.seen ? 'Continue' : 'Start', 'read', i.id, '', 'padding:9px 15px;font-size:15px')}</div></div></div>`;
function sorted(l) { const k = DB.set.sort; return k === 'sheet' ? l : [...l].sort((a, b) => k === 'name' ? a.name.localeCompare(b.name) : k === 'rating' ? (b.rating || 0) - (a.rating || 0) : k === 'seen' ? b.seen - a.seen : (b.t || 0) - (a.t || 0)); }

// ---- one title
const topBar = i => `<div class="r b" style="margin-bottom:64px">${`<button class="btn q round over" data-a=back aria-label=Back>${svg('back')}</button>`}${`<button class="btn q round over" data-a=edit data-v=${i.id} aria-label=Edit>${svg('edit')}</button>`}</div>`;
function detail(i) {
  const want = i.list === 'want', left = i.total ? i.total - (i.seen || 0) : 0, rel = i.rel || [], card = (h, r = '') => `<div class=card style="margin-top:10px"><div class="r b" style="margin-bottom:10px"><div style="font:800 19px G">${h}</div>${r}</div>`;
  const stats = want ? '' : i.list === 'anime' ? st3([i.rating ? '★ ' + i.rating : '–', 'my rating', 'gold'], [i.movies || 0, 'movies'], [i.rewatches || 0, 'rewatches']) : i.list === 'drama' ? st3([i.rating ? '★ ' + i.rating : '–', 'my rating', 'gold'], [i.min || DB.set.dramaMin, 'min an episode'], [n1(i.seen * (i.min || DB.set.dramaMin) / 60) + ' hrs', 'watched']) : st3([i.rating ? '★ ' + i.rating : '–', 'my rating', 'gold'], [i.total || '?', 'chapters'], [i.release === 'Finished' ? 'Yes' : 'No', 'finished']);
  const start = want ? btn(i.movie ? 'I watched it' : 'Start watching', 'begin', i.id, '', 'width:100%;margin-top:14px') : i.list === 'drama' && i.status === 'About To' ? btn('Start watching', 'start', i.id, '', 'width:100%;margin-top:14px') : '';
  return `${i.img ? `<div class=hero style="background-image:url('${esc(i.img)}')"></div>` : ''}${topBar(i)}<div class=r style="align-items:flex-end;gap:16px">${I(i, 122, 174, 'border:2px solid #ffffffb3;border-radius:20px;box-shadow:0 12px 30px #000a')}<div class=g><h1 style="font-size:${fit(i.name, wide() - 142, i.name.length > 26 ? 25 : i.name.length > 14 ? 31 : 42)}px;margin-bottom:12px;text-shadow:0 2px 14px #000">${esc(i.name)}</h1>${want ? `<span class="pill f" style="${pc('About To')}">To watch</span>` : `<button class=press data-a=setStatus data-v=${i.id}>${pill(i.status, 1)}</button>${isNew(i) ? ' ' + NEWS : ''}`}</div></div>${stats}${start}
    ${want && (i.story || i.genre) ? `<div class=card style="margin-top:10px">${i.movie ? '' : `<div class=num>${i.epsText ? esc(i.epsText) : (i.total || '?') + ' episodes'}</div>`}<div style="margin-top:4px;font-weight:600">${esc(i.genre)}</div><div style="color:#ffa3a8;font-weight:700">${esc(i.vibe)}</div><div class=raw style="margin-top:9px;color:#e0e8ef">${esc(i.story)}</div></div>` : ''}
    ${want || start ? '' : `<div class=card style="margin-top:10px"><div class="r b" style="margin-bottom:9px"><div class=num><span data-n=${i.id} style="display:inline-block">${i.seen ?? 'Not set'}</span> <span class=mu style="font-size:16px">of ${i.total || '?'} ${word(i)}</span></div>${left > 0 ? `<b style="color:var(--sky)">${left} left</b>` : ''}</div>${bar(i.seen || 0, i.total, i.id)}${i.parts ? '' : `<div class=r style="margin-top:13px;gap:8px">${btn('+1', 'plus', i.id + ',1', 'q', 'padding:12px 14px;font-size:18px')}${btn('+5', 'plus', i.id + ',5', 'q', 'padding:12px 14px;font-size:18px')}<div class=g>${step('addN', DB.set.addN)}</div></div>${btn(`Add <span id=addn>${DB.set.addN}</span> ${word(i)}`, 'addN', i.id, '', 'width:100%;margin-top:9px')}`}${i.guide ? btn('Open the episode guide', 'naruto', '', 'q', 'width:100%;margin-top:10px') : i.list === 'anime' && !i.parts && !i.movie ? btn(i.gd ? 'Open the episode guide' : 'Make an episode guide', 'guide', i.id, 'q', 'width:100%;margin-top:10px') : ''}${i.list === 'manga' ? btn('Open the chapters', 'chapters', i.id, 'q', 'width:100%;margin-top:10px') + btn('Set my chapter', 'chapter', i.id, 'q', 'width:100%;margin-top:10px') : ''}</div>`}
    ${i.parts ? card('Parts', `<b class=mu>${i.parts.filter(p => p.done).length} of ${i.parts.length}</b>${btn('+ Add', 'partEdit', i.id + ',-1', 'q', 'padding:7px 13px;font-size:14px')}`) + i.parts.map((p, n) => `<div class=li><button class="r g" data-a=part data-v="${i.id},${n}"><div class=g><b>${esc(p.name)}</b><span class="s mu">${p.arc ? `Part ${esc(p.arc)} · ` : ''}${p.type === 'Movie' ? 'Movie' : (p.total || '?') + ' episodes'}</span></div><span class="sw ${p.done ? 'on' : ''}"></span></button><button data-a=partEdit data-v="${i.id},${n}" aria-label="Edit ${esc(p.name)}" style="padding:8px 0 8px 4px">${svg('edit')}</button></div>`).join('') + '</div>' : ''}
    ${i.list === 'anime' && !i.parts ? card('Seasons', `<b class=mu>${epsOf(i).length} in your list</b>`) + seasonGrid(i) + '</div>' : ''}
    ${i.where ? `<div class="card r b" style="margin-top:10px"><span class=mu>Where I watched it</span><b class=raw style="font:800 17px G">${esc(i.where)}</b></div>` : ''}
    ${i.list === 'drama' && i.vibe ? `<div class="card raw" style="margin-top:10px">${esc(i.vibe)}</div>` : ''}
    ${i.list !== 'manga' ? card('Release status', btn('+ Add', 'rel', i.id + ',-1', 'q', 'padding:7px 13px;font-size:14px')) + (i.release ? `<b class=gold style="display:block;margin-bottom:8px">${esc(i.release)}</b>` : '') + (rel.length ? '' : '<div class=mu>Nothing here yet.</div>') + rel.map((m, n) => `<button class="r b relrow" data-a=rel data-v="${i.id},${n}"><div class=g><b style="font:700 15px/1.2 G">${esc(m.n)}</b><div class="mu s">${m.m ? 'Movie · ' : ''}${when(m.a) || 'Date to be announced'}${m.b && when(m.b) !== when(m.a) ? ' to ' + when(m.b) : ''}</div></div>${m.s ? pill(m.s) : ''}</button>`).join('') + '</div>' : ''}
    ${i.note && i.note !== 'P' ? card('My note') + `<div class=raw>${esc(i.note)}</div></div>` : i.note ? '<div class="card mu" style="margin-top:10px">Marked Pending in your sheet</div>' : ''}`;
}

/** The season numbers (green = watched, yellow = partly, grey = not yet) and, below them, the episodes of the one that is open. */
function seasonGrid(i) {
  const eps = epsOf(i), k = top_().season, e = eps[k], n = e && e.split('1').length - 1;
  return `<div class=sn>${eps.map((x, j) => { const c = !x.includes('1') ? '' : x.includes('0') ? 'part' : 'all'; return `<button class="${c} ${j === k ? 'open' : ''}" data-a=season data-v="${i.id},${j}" aria-label="Season ${j + 1}, ${{ all: 'watched', part: 'partly watched' }[c] || 'not watched'}">${j + 1}${i.sNotes?.[j + 1] ? `<small>${esc(i.sNotes[j + 1])}</small>` : ''}</button>`; }).join('')}${i.guide ? '' : `<button data-a=seasonEdit data-v="${i.id},-1" aria-label="Add a season">+</button>`}</div>${e === undefined ? '' : `<div class=eps><div class="r b"><div><div style="font:800 18px G">Season ${k + 1}${i.sNotes?.[k + 1] ? ' · ' + esc(i.sNotes[k + 1]) : ''}</div><div class="s mu">${e ? `${n} of ${e.length} watched` : 'No episodes yet. Tap Edit to add them.'}</div></div><div class=r style="gap:7px">${e ? btn(n < e.length ? 'Mark all' : 'Unmark all', 'epAll', i.id + ',' + k, 'q', 'padding:8px 11px;font-size:14px') : ''}${btn('Edit', 'seasonEdit', i.id + ',' + k, 'q', 'padding:8px 11px;font-size:14px')}</div></div>${e ? `<div class=ep>${[...e].map((x, j) => `<button class="${x === '1' ? 'w1' : ''}" data-a=epi data-v="${i.id},${k},${j}">${j + 1}</button>`).join('')}</div>` : ''}</div>`}`;
}

// ---- edit and add. D is a copy, so Cancel really cancels
const NUMS = { anime: [['seen', 'Episodes watched'], ['total', 'Total episodes'], ['seasons', 'Seasons'], ['movies', 'Movies'], ['rewatches', 'Rewatches']], want: [['total', 'Total episodes']], drama: [['seen', 'Episodes watched'], ['total', 'Total episodes'], ['min', 'Minutes per episode']], manga: [['seen', 'Chapters read'], ['total', 'Chapters out']] };
const TEXTS = { anime: [['release', 'Next release', 'For example: Season 4 in 2027'], ['note', 'My note', '']], want: [['genre', 'Genre', 'Action, Comedy'], ['vibe', 'Vibe', 'Wholesome'], ['story', 'Story', '']], drama: [['vibe', 'What it is about', '']], manga: [] };
const KINDS = { anime: [['shonen', 'Shonen'], ['romance', 'Romance']], want: [['shonen', 'Shonen'], ['romance', 'Romance']], drama: [['k', 'K-drama'], ['c', 'C-drama']] };
const LIST = { anime: 'anime', want: 'anime to watch', drama: 'drama', manga: 'manga' };
function editPage() {
  const i = D, st = i.list === 'manga' ? MSTAT : i.list === 'want' ? null : STAT, K = KINDS[i.list];
  return `<div class="card r" style="gap:15px;border-radius:26px">${I(i, 92, 130, 'border-radius:16px')}<div class=g><div class=mu>${i.id ? 'Edit' : 'Add'} ${LIST[i.list]}</div>${i.id ? `<h1 style="font-size:${fit(i.name, wide() - 140, i.name.length > 20 ? 23 : 31)}px;margin:2px 0 10px">${esc(i.name)}</h1>` : '<div style="height:8px"></div>'}${btn(i.img ? 'Change poster' : 'Find poster + details', 'poster', '', 'q', 'padding:8px 12px;font-size:14px')}</div></div>
    <div class=card style="margin-top:10px"><div class=lb>Name</div><input class=txt data-f=name value="${esc(i.name)}" placeholder="Type the name" autocomplete=off></div>
    ${st ? `<div class=card style="margin-top:10px"><div class=lb>Status</div><div class=ch style="justify-content:center">${st.map(k => `<button class="${i.status === k ? 'on' : ''}" data-a=dstat data-v="${k}" style="${pc(k)}"><i class=dot></i>${k}</button>`).join('')}</div></div>
    <div class=card style="margin-top:10px"><div class="r b"><span class=lb style="margin:0">My rating</span><div class=r style="gap:8px"><button class="btn q round" style="width:38px;height:38px" data-a=nudge data-v=-0.1 aria-label="Rating down">−</button><span id=rv class="num gold" style="font-size:30px;min-width:84px;text-align:center">${i.rating ? '★ ' + i.rating : 'None'}</span><button class="btn q round" style="width:38px;height:38px" data-a=nudge data-v=0.1 aria-label="Rating up">+</button></div></div>
      <div class=rate id=rate style="--v:${((i.rating || 1) - 1) / 9}"><div class=tr><i></i></div><div class=kn></div>${Array.from({ length: 10 }, (_, k) => `<s style="left:${k / 9 * 100}%">${k + 1}</s>`).join('')}</div>${i.rating ? `<button class="mu s" style="display:block;margin:8px auto 0;padding:6px 14px" data-a=norate>Remove rating</button>` : ''}</div>` : ''}
    <div class=card style="margin-top:10px;padding:4px 14px">${NUMS[i.list].map(([k, t]) => i.guide && k === 'seen' ? `<div class=row><b>${t}</b><span class=mu>${i.seen}, from the guide</span></div>` : `<div class=row><b>${t}</b>${step(k, i[k], i.list === 'manga' && k === 'seen' ? 'Not set' : k === 'min' ? DB.set.dramaMin : '0')}</div>`).join('')}
      ${K ? `<div class=row><b>List</b><div style="width:210px">${seg('dkind', K.map(k => k[1]), K.findIndex(k => k[0] === i.kind)).replace('seg"', 'seg" id=dk')}</div></div>` : `<div class=row><b>Is it finished?</b><button class="sw ${i.release === 'Finished' ? 'on' : ''}" data-a=fin aria-label="Finished"></button></div>`}
      ${i.list === 'want' ? `<div class=row><b>It is a movie</b><button class="sw ${i.movie ? 'on' : ''}" data-a=dmovie aria-label="Movie"></button></div>` : ''}</div>
    ${i.list === 'anime' || i.list === 'drama' ? `<div class=card style="margin-top:10px"><div class=lb>Where I watched it</div><div class=ch>${[...new Set([...DB.set.places, ...(i.where ? [i.where] : [])])].map(p => `<button class="raw ${i.where === p ? 'on' : ''}" data-a=dwhere data-v="${esc(p)}">${esc(p)}</button>`).join('')}</div><div class="s mu" style="margin-top:9px">Change these choices in Settings, Lists.</div></div>` : ''}
    ${TEXTS[i.list].length ? `<div class=card style="margin-top:10px">${TEXTS[i.list].map(([k, t, ph], n) => `<div class=lb style="margin-top:${n ? 13 : 0}px">${t}</div>${k === 'story' ? `<textarea class=txt rows=4 data-f=${k}>${esc(i[k])}</textarea>` : `<input class=txt data-f=${k} value="${esc(i[k])}" placeholder="${ph}">`}`).join('')}</div>` : ''}
    <div class=r style="margin-top:14px">${btn('Cancel', 'back', '', 'q')}${btn(i.id ? 'Save changes' : 'Add to my list', 'saveEdit', '', 'g')}</div>${i.id && !i.guide ? `<button data-a=del data-v=${i.id} style="display:block;margin:16px auto 0;padding:10px 20px;color:#ff9a9f;font:700 16px G">Delete</button>` : ''}`;
}

// ---- Naruto guide
const LB = { c: ['Canon', 'done', 'Part of the main story'], goal: ['Your goal', 'going', 'Watch up to here next'], g: ['Good filler', 'blue', 'Extra, but worth it'], b: ['Skip', 'drop', 'Bad filler'], w: ['Watched', 'done', ''] };
const GL = { ...LB, f: ['Filler', 'going'], '.': ['Not set', 'about'] }, lbc = k => `--pc:${k === 'g' ? '86 170 255' : `var(--${GL[k][1]})`}`;
function narutoPage() {
  const k = ['naruto', 'shippuden'][S.naruto], x = nextEp();
  return `<div class=r><button class="btn q round" data-a=back aria-label=Back>${svg('back')}</button><h1 style="font-size:29px">Naruto episode guide</h1></div>${seg('naruto', ['Naruto ' + count('naruto'), 'Shippuden ' + count('shippuden')], S.naruto)}
    <div class="r b s" style="margin:13px 0 0;font-weight:700;gap:4px">${[['#3f9e3a', 'Watched'], ['#7fe05a', 'Canon', 1], ['#56aaff', 'Good filler', 1], ['#c23440', 'Bad filler']].map(([c, t, o]) => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px;${o ? 'box-shadow:inset 0 0 0 2px ' : 'background:'}${c}"></i>${t}</span>`).join('')}</div>
    <div id=eps style="padding-bottom:84px">${G(k).arcs.map((a, n) => { const l = labelOf(k, n), lo = a.eps[0], hi = a.eps.at(-1); return `<div class=arcwrap id=arc${n}><div class=ar><span>${esc(a.name)} <span class="mu s" style="white-space:nowrap">${lo === hi ? lo : lo + '–' + hi}</span></span><button class=arcl data-a=label data-v=${n}><span class="pill" style="${lbc(l)}">${LB[l][0]} <span style="opacity:.7;font-size:10px">▾</span></span></button></div><div class=ep>${a.eps.map(e => `<button data-a=ep data-v=${e} class="${saw(k, e) ? 'w1' : typeOf(k, e, n)} ${x && x.k === k && x.e === e ? 'nx' : ''}">${e}</button>`).join('')}</div></div>`; }).join('')}</div>
    ${x ? `<div class="card dock"><div><div class="s mu">Next up, ${x.k === 'naruto' ? 'Naruto' : 'Shippuden'}</div><div class=num>Episode ${x.e}</div></div>${btn('Mark watched', 'next')}</div>` : ''}`;
}

// ---- the guide of any other anime, the chapters of a manga
const legend = l => `<div class=lg>${l.map(([c, t, o]) => `<span><i style="${o ? 'box-shadow:inset 0 0 0 2px ' : 'background:'}${c}"></i>${t}</span>`).join('')}</div>`;
const subHead = (t, b = '') => `<div class=r><button class="btn q round" data-a=back aria-label=Back>${svg('back')}</button><h1 class=g style="font-size:${fit(t, wide() - 120, t.length > 22 ? 22 : 28)}px">${esc(t)}</h1>${b}</div>`;
const span = (a, b) => a === b ? a : a + '–' + b;
function guidePage(i) {
  const eps = epsOf(i), x = nextOf(i, eps), t = top_(), k = t.season = Math.min(t.season ?? x?.s ?? 0, Math.max(0, eps.length - 1)), nm = j => 'Season ' + (j + 1);
  return `${subHead(i.name + ' guide', `<button class="btn q round" data-a=arcEdit data-v="${i.id},${k}" aria-label="Add an arc">${svg('plus')}</button>`)}
    ${eps.length < 2 ? '' : eps.length < 4 ? seg('gseason', eps.map((_, j) => nm(j)), k, 'margin-top:12px') : `<div class=sn style="margin-top:14px">${eps.map((e, j) => `<button class="${!e.includes('1') ? '' : e.includes('0') ? 'part' : 'all'} ${j === k ? 'open' : ''}" data-a=gseason data-v=${j} aria-label="${nm(j)}">${j + 1}</button>`).join('')}</div>`}
    ${legend([['#3f9e3a', 'Watched'], ['#7fe05a', 'Canon', 1], ['#ffcb2e', 'Filler', 1], ['#56aaff', 'Good', 1], ['#c23440', 'Skip']])}
    <div style="padding-bottom:84px">${blocks(i, k, eps).map(b => { const v = [i.id, k, b.a, b.b].join(), all = !eps[k].slice(b.a - 1, b.b).includes('0'), l = all ? 'w' : b.own ? b.l : b.t, one = b.a === b.b;
      return `<div class=arcwrap><div class=ar><span>${esc(b.n || (b.t === 'f' ? 'Filler' : one ? 'Episode' : 'Episodes'))} <span class="mu s" style="white-space:nowrap">${span(b.a, b.b)}</span></span><button class=arcl data-a=gl data-v="${v}"><span class=pill style="${lbc(l || '.')}">${l ? GL[l][0] : 'Mixed'} <span style="opacity:.7;font-size:10px">▾</span></span></button></div><div class=ep>${Array.from({ length: b.b - b.a + 1 }, (_, n) => b.a + n).map(e => `<button data-a=epi data-v="${i.id},${k},${e - 1}" class="${eps[k][e - 1] === '1' ? 'w1' : kindOf(i, b, e)} ${x && x.s === k && x.e === e ? 'nx' : ''}">${e}</button>`).join('')}</div></div>`; }).join('') || empty('This season has no episodes yet. Add them on the anime page.')}
    <button data-a=guideOff data-v=${i.id} style="display:block;margin:24px auto 0;padding:10px 20px;color:#ff9a9f;font:700 15px G">Turn this guide off</button></div>
    ${x ? `<div class="card dock"><div><div class="s mu">Next up${eps.length > 1 ? ', ' + nm(x.s) : ''}</div><div class=num>Episode ${x.e}</div></div>${btn('Mark watched', 'gnext', i.id)}</div>` : ''}`;
}
function chapterPage(i) {
  const seen = i.seen || 0, n = Math.max(i.total || 0, seen), t = top_(), last = Math.max(0, Math.ceil(n / 50) - 1), k = t.part = Math.min(t.part ?? Math.floor(seen / 50), last), lo = k * 50 + 1, hi = Math.min(n, lo + 49);
  return `${subHead(i.name + ' chapters')}<div class=card style="margin-top:12px"><div class="r b" style="margin-bottom:9px"><div class=num>${i.seen ?? 'Not set'} <span class=mu style="font-size:16px">of ${i.total || '?'} chapters</span></div>${n > seen ? `<b style="color:var(--sky)">${n - seen} left</b>` : ''}</div>${bar(seen, n, i.id)}</div>
    ${!n ? empty('Set how many chapters are out on the Edit page first.') : `${last ? `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:12px">${Array.from({ length: last + 1 }, (_, j) => btn(span(j * 50 + 1, Math.min(n, j * 50 + 50)), 'cpart', j, j === k ? '' : 'q', 'padding:10px 2px;font-size:13.5px')).join('')}</div>` : ''}
    <div class=ar><span>Chapters <span class="mu s">${span(lo, hi)}</span></span>${seen < hi ? `<button class=arcl data-a=chap data-v="${i.id},${hi}"><span class=pill style="--pc:var(--about)">Mark all</span></button>` : ''}</div><div class="ep chap">${Array.from({ length: hi - lo + 1 }, (_, j) => lo + j).map(c => `<button data-a=chap data-v="${i.id},${c}" class="${c <= seen ? 'w1' : ''} ${c === seen + 1 ? 'nx' : ''}">${c}</button>`).join('')}</div><div class="s mu ctr" style="margin-top:14px">Tap the last chapter you read. Tap it again to go one back.</div>`}`;
}

// ---- the sheets inside the app. [field, heading, kind of cell]: t text, n number, r rating, s status, m movie, w where, f finished, g To Watch or Watching, h counted by the app
const YES = 'Yes', COLS = {
  anime: [['name', 'Anime name', 't'], ['rating', 'Rating', 'r'], ['status', 'Status', 's'], ['seen', 'Watched', 'n'], ['total', 'Total', 'n'], ['seasons', 'Seasons', 'n'], ['movies', 'Movies', 'n'], ['release', 'Next release', 't'], ['rewatches', 'Rewatches', 'n'], ['note', 'My note', 't'], ['where', 'Where I watched it', 'w']],
  want: [['name', 'Anime name', 't'], ['status', 'Status', 'g'], ['total', 'Episodes', 'n'], ['movie', 'Movie', 'm'], ['genre', 'Genre', 't'], ['vibe', 'Vibe', 't'], ['topic', 'Primary category', 't'], ['story', 'Story', 't']],
  drama: [['name', 'Drama name', 't'], ['rating', 'Rating', 'r'], ['status', 'Status', 's'], ['seen', 'Watched', 'n'], ['total', 'Total', 'n'], ['min', 'Minutes', 'n'], ['hours', 'Hours', 'h'], ['vibe', 'What it is about', 't'], ['where', 'Where I watched it', 'w']],
  manga: [['name', 'Manga name', 't'], ['status', 'Status', 's'], ['seen', 'Read', 'n'], ['total', 'Chapters', 'n'], ['rating', 'Rating', 'r'], ['release', 'Finished?', 'f']]
};
const tabsNow = () => [['Shonen', 'anime', 'shonen'], ['Romance', 'anime', 'romance'], ['To Watch Shonen', 'want', 'shonen'], ['To Watch Romance', 'want', 'romance'], ...(DB.set.hideDramas ? [] : [['K-drama', 'drama', 'k'], ['C-drama', 'drama', 'c']]), ['Manga', 'manga'], ...DB.items.filter(i => i.parts && i.list !== 'drama').map(i => [i.name, 'parts', i.id]), ...(DB.items.some(i => i.guide) ? [['Naruto order', 'naruto']] : []), ...DB.items.filter(i => i.gd).map(i => [i.name + ' order', 'gd', i.id]), ['Time Spent', 'time']];
function sheetsPage() {
  const T = tabsNow(), k = S.sheet = Math.min(S.sheet, T.length - 1), [, list, x] = T[k], C = COLS[list]?.filter(c => c[0] !== 'topic' || x === 'shonen'), side = top_().side, td = (a, v, t, c = '') => `<td class="${c}" data-a=${a} data-v="${v}">${t}</td>`; let h, rows, sums = '';
  if (C) {
    const l = of(list, x), t = totals(l), E = list === 'anime' ? l.map(i => i.parts ? [] : epsOf(i)) : [], S1 = Array.from({ length: Math.max(0, ...E.map(e => e.length)) }, (_, j) => j), hrs1 = i => n1((i.seen || 0) * (i.min || DB.set.dramaMin) / 60);
    // one cell per season: watched / episodes, green or yellow like on the title's page. The first empty one adds a season.
    const seas = (i, e) => S1.map(j => { const q = e[j], w = q && q.split('1').length - 1, add = j === e.length && !i.guide && !i.movie && !i.parts; return q === undefined ? add ? td('scol', i.id + ',-1', '+', 'c mu') : '<td></td>' : `<td class=c data-a=scol data-v="${i.id},${j}" style="${w ? pc(w < q.length ? 'On Going' : 'Done') : '--pc:13 22 34'}">${w} / ${q.length}</td>`; }).join('');
    const T1 = { name: 'Total', seen: nf(t.seen), total: nf(t.total), status: list === 'want' ? '' : nf(t.left) + ' left', hours: n1(sum(l, i => (i.seen || 0) * (i.min || DB.set.dramaMin)) / 60) };
    sums = `<tr class=sum><th class=k></th>${C.map(([f]) => `<th class="${f === 'name' ? 'n' : f === 'status' ? '' : 'c'}">${T1[f] ?? ''}</th>`).join('')}${S1.map(() => '<th></th>').join('')}</tr>`;
    h = [...C.map(c => c[1]), ...S1.map(j => 'Season ' + (j + 1))]; rows = l.map((i, n) => `<tr style="${i.status ? pc(i.status) : ''}">${td('show', i.id, n + 1, 'k')}${C.map(([f, , y]) => td('cell', i.id + ',' + f, y === 'g' ? 'To Watch' : y === 'h' ? hrs1(i) : y === 'm' ? (i[f] ? YES : '') : f === 'total' && i.epsText ? esc(i.epsText) : esc(i[f]), f === 'name' ? 'n' : 'nrh'.includes(y) ? 'c' : y === 't' || y === 'w' ? 'raw' : '')).join('')}${seas(i, E[n] || [])}</tr>`);
  }
  else if (list === 'time') { h = ['Time spent', 'Value']; rows = timeRows().filter(r => !DB.set.hideDramas || !/drama/.test(r[0])).map(([t, v, key], n) => { const c = v.toLocaleString('en-US'); return `<tr><td class=k>${n + 1}</td>${key ? td('set', key, t, 'n') + td('set', key, c + ' <b style="color:var(--sky)">Change</b>') : `<td class=n>${t}</td><td>${c}</td>`}</tr>`; }); }
  else if (list === 'parts') { h = ['Name', 'Watched', 'Part', 'Episodes', 'Type']; rows = item(x).parts.map((p, n) => { const v = x + ',' + n, e = (t, c) => td('partEdit', v, esc(t), c); return `<tr style="${p.done ? pc('Done') : ''}">${e(n + 1, 'k')}${e(p.name, 'n')}${td('part', v, p.done ? YES : '', 'c')}${e(p.arc, 'c')}${e(p.total, 'c')}${e(p.type)}</tr>`; }); }
  else { const l = list === 'naruto' ? ['naruto', 'shippuden'].flatMap((q, s) => G(q).arcs.flatMap((a, n) => a.eps.map(e => [s, e, a.name, GL[typeOf(q, e, n)][0], saw(q, e), 'nlabel', s + ',' + n, 'nep', s + ',' + e])))
      : guideRows(item(x)).map(([s, e, arc, kind, w, a, b]) => [s, e, arc, GL[kind][0], w, 'gl', [x, s, a, b].join(), 'epi', [x, s, e - 1].join()]);
    if (list === 'naruto') l.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    h = ['Episode', 'Watched', 'Type', 'Arc']; rows = l.map(([s, e, arc, ty, w, la, lv, wa, wv], n) => `<tr style="${w ? pc('Done') : ''}">${td(wa, wv, n + 1, 'k')}${td(wa, wv, `${list === 'naruto' ? ['Naruto', 'Shippuden'][s] : 'S' + (s + 1) + ' ·'} ${e}`, 'n')}${td(wa, wv, w ? YES : '', 'c')}${td(la, lv, ty)}${td(la, lv, esc(arc))}</tr>`); }
  return `<div class=sbar><button class="btn q round" data-a=back aria-label=Back>${svg('back')}</button><h1>My sheets</h1><div class=acts>${btn(svg('turn') + (side ? 'Upright' : 'Turn'), 'turn', '', 'q')}${C || list === 'parts' ? btn('+ Row', 'rowAdd', '', 'q') : ''}${btn('Save', 'sheetSave')}</div><div class=tabs>${T.map((t, j) => btn(esc(t[0]), 'tabTo', j, j === k ? '' : 'q')).join('')}</div></div>${rows.length ? `<div class=grid data-g="${list + (x || '')}"><table><thead><tr><th class=k>#</th>${h.map((t, j) => `<th class=${j ? '' : 'n'}>${t}</th>`).join('')}</tr>${sums}</thead><tbody>${rows.join('')}</tbody></table></div>` : empty('This sheet is empty. Tap + Row.')}`;
}

// ---- settings: [key, icon, colour, name, small text, choices]   choices: list of [value, word], 'on' for a switch, or a number box {unit,min,max}
const B = '#5ccbff', Y = '#ffcb2e', GR = '#7fe05a', R = '#ff8a8f', VI = '#b98aff';
const SET = [['Backup and export', [['backup', 'up', B, 'Automatic backup', 'In Download, Tsuzuku folder', [['off', 'Off'], ['daily', 'Daily'], ['weekly', 'Weekly']]], ['!xlsx', 'sheet', GR, 'Export to Google Sheets', 'All pages as one Excel file'], ['!import', 'save', VI, 'Import from Excel', 'Bring in your sheet again'], ['!clear', 'pic', R, 'Start with an empty list', 'Removes every title in the app']]],
  ['Time counting', [['animeMin', 'clock', B, 'Anime episode', 'Length of one episode', { unit: 'min', min: 1, max: 200 }], ['dramaMin', 'Dramas', R, 'New drama episode', 'Asked again for each one', { unit: 'min', min: 1, max: 300 }], ['movieHours', 'film', Y, 'Movie hours', 'You type this yourself', { unit: 'h', min: 0, max: 99999 }], ['unit', 'clock', GR, 'Show time in', '', [['days', 'Days'], ['hours', 'Hours']]], ['addBy', 'plus', VI, 'The + Add button adds', '', [[1, '1 episode'], [2, '2 episodes'], [3, '3 episodes'], [5, '5 episodes']]]]],
  ['Look', [['accent', 'paint', R, 'Button colour', '', [['theme', 'From the theme'], ['red', 'Red'], ['blue', 'Blue'], ['orange', 'Orange'], ['purple', 'Purple'], ['green', 'Green']]], ['glass', 'drop', B, 'Glass effect', 'Choose Soft if the app feels slow', [['strong', 'Strong'], ['soft', 'Soft'], ['off', 'Off']]], ['intro', 'film', R, 'Opening animation', 'When the app starts', 'on'], ['back', 'pic', GR, 'Poster colours behind pages', '', 'on'], ['soft', 'eye', Y, 'Status colours', '', [['soft', 'Soft'], ['bright', 'Bright']]], ['bounce', 'sort', VI, 'Bouncy movement', '', 'on'], ['text', 'text', Y, 'Text size', '', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']]]]],
  ['Home page', [['open', 'Home', B, 'Open the app on', '', [['Home', 'Home'], ['Watched', 'Watched'], ['To Watch', 'To Watch'], ['Manga', 'Manga']]], ['shelf', 'books', R, 'Book shelf', '', 'on'], ['split', 'clock', GR, 'Hours bar', '', 'on'], ['guide', 'star', Y, 'Naruto guide', 'Turn off when you finish', 'on'], ['hideDramas', 'eye', VI, 'Hide dramas', 'Removes them from Home and the menu', 'on']]],
  ['Lists', [['!sheets', 'sheet', R, 'Open my sheets', 'Change any cell, the app follows'], ['sort', 'sort', GR, 'Sort anime by', '', [['sheet', 'Sheet order'], ['name', 'Name'], ['rating', 'My rating'], ['seen', 'Most watched'], ['recent', 'Last changed']]], ['!places', 'film', VI, 'Where I watched it', 'Your list of apps and websites'], ['seasons', 'books', B, 'Show seasons in the list', '', 'on'], ['autoDone', 'Watched', Y, 'Mark Done at last episode', '', 'on'], ['ask', 'bell', R, 'Ask before deleting', '', 'on']]],
  ['Online', [['!seasonCheck', 'bell', Y, 'Check for new seasons', 'Goes online only when you tap this'], ['!posters', 'pic', R, 'Get missing posters', 'Needs internet']]]];
const THEMES = [['rain', 'Rain & Ink', '#0b121b', '#de3e4a', '#5ccbff'], ['more-rain', 'More rain', '#1d2b3a', '#2f8fcd', '#5ccbff'], ['more-ink', 'More ink', '#000', '#de3e4a', '#fff']];
const setting = k => SET.flatMap(s => s[1]).find(r => r[0] === k);
function settings() {
  const s = DB.set, last = +Phone.get('backed') || 0, days = Math.floor((Date.now() - last) / 864e5);
  const row = ([k, ic, c, t, d, o]) => { const v = o === 'on' ? `<span class="sw ${s[k] ? 'on' : ''}"></span>` : Array.isArray(o) ? `<b class=mu style="font-size:15px">${(o.find(x => x[0] === s[k]) || o[0])[1]}</b>` : o ? `<b class=mu style="font-size:15px">${s[k]} ${o.unit}</b>` : '<span class=mu style="font:800 22px G">›</span>'; return `<button class=li data-a=${k[0] === '!' ? k.slice(1) : 'set'} data-v="${k}"><div class=ic style="background:${c}">${svg(ic)}</div><div class=g><b>${t}</b>${d ? `<span class="s mu">${d}</span>` : ''}</div>${v}</button>`; };
  return `<h1>Settings</h1><div class=card style="margin-top:14px;border-radius:26px;padding:18px;background:linear-gradient(130deg,#2f9fe099,#ffffff1f)"><div class=num>Keep your list safe</div><div style="margin:3px 0 13px">${last ? 'Last backup ' + (days ? days + (days > 1 ? ' days ago' : ' day ago') : 'today') : 'Not backed up yet'}</div><div class=r>${btn('Back up now', 'backup', '', 'g')}${btn('Restore', 'restore', '', 'q g')}</div></div>
    ${SET.map(([h, l]) => `<h2 style="font-size:20px;margin:20px 0 9px">${h}</h2>${h === 'Look' ? `<div class=th style="margin-bottom:10px">${THEMES.map(([k, n, a, b, c]) => `<button class="press ${s.theme === k ? 'on' : ''}" data-a=theme data-v=${k} style="background:${a}"><div style="display:flex;gap:5px"><i style="flex:1;height:26px;border-radius:9px;background:${b}"></i><i style="flex:1;height:26px;border-radius:9px;background:${c}"></i></div><div style="font:700 14px G;margin-top:7px">${n}</div></button>`).join('')}</div>` : ''}<div class="card set">${l.map(row).join('')}</div>`).join('')}<div class="mu s ctr" style="margin-top:22px">Tsuzuku ${VERSION}. Works without internet.<br>Posters come from AniList and TVMaze.</div>`;
}

// ---- drawing the page
const NAV = () => ['Home', 'Watched', 'To Watch', 'Dramas', 'Manga', 'Settings'].filter(n => n !== 'Dramas' || !DB.set.hideDramas);
function look() {
  const s = DB.set, r = document.documentElement;
  document.body.className = [s.glass, 't-' + s.theme, 'ac-' + s.accent, s.bounce ? '' : 'flat', s.soft === 'bright' ? 'bright' : '', document.body.classList.contains('up') ? 'up' : '', document.body.classList.contains('keys') ? 'keys' : '', sideNow ? 'wide' : ''].join(' ');
  r.style.setProperty('--z', { small: .92, normal: 1, large: 1.12 }[s.text]); r.style.background = getComputedStyle(document.body).getPropertyValue('--bg').replace(/(.+)/, 'rgb($1)');
}
function drawNav() { const l = NAV(), k = Math.max(0, l.indexOf(tab)); $('#nav').innerHTML = `<span class=drop></span><div class=base>${l.map(n => `<button class=o>${svg(n)}${n}</button>`).join('')}</div>`; $('#nav .drop').innerHTML = `<span class=copy aria-hidden=true>${l.map(n => `<span class=l>${svg(n)}${n}</span>`).join('')}</span>`; $('#nav').style.setProperty('--n', l.length); lens.x = lens.to = k; lens.v = lens.up = lens.vu = lens.goal = 0; lens.draw(); }
let sideNow = false, turnY = null, W0 = innerWidth; // only the sheets can lie sideways; whatever page comes up decides it here, so nothing else can stay turned
/** fresh = a new page came up: animate it in and start at its own scroll place. */
function render(fresh, y) {
  const p = $('#page'), old = {}; document.querySelectorAll('#page [data-c]').forEach(e => old[e.dataset.c] = e.style.getPropertyValue('--v'));
  const at = fresh ? y || 0 : scrollY, t = top_(), was = p.querySelector('.grid'), tabs = p.querySelector('.tabs')?.scrollLeft; if (was) gridAt[was.dataset.g] = [was.scrollLeft, was.scrollTop];
  if (t?.id && t.v !== 'edit' && !item(t.id)) { stack.pop(); return render(1); }
  const side = t?.v === 'sheets' && !!t.side; if (side !== sideNow) { sideNow = side; turnY = at; Phone.turn(side); document.body.classList.toggle('wide', side); }
  p.className = (t ? 'sub ' : '') + (fresh ? 'in' : ''); p.innerHTML = V[t ? t.v : tab]();
  $('#dock').replaceChildren(...p.querySelectorAll('.dock')); if (fresh) rub.stop(); // outside the page: a stretched page would carry it along
  const g = p.querySelector('.grid'), tb = p.querySelector('.tabs'); if (g && gridAt[g.dataset.g]) g.scrollTo(...gridAt[g.dataset.g]); if (tb) { if (tabs !== undefined) tb.scrollLeft = tabs; else { const b = tb.children[S.sheet]; tb.scrollLeft = b.offsetLeft - 60; } }
  scrollTo(0, at);
  if (!fresh) p.querySelectorAll('[data-c]').forEach(e => { const n = e.style.getPropertyValue('--v'), o = old[e.dataset.c]; if (o !== undefined && o !== n) { e.style.setProperty('--v', o); e.offsetWidth; e.style.setProperty('--v', n); } });
  if (popId) { p.querySelectorAll(`[data-n="${popId}"]`).forEach(e => e.classList.add('pop')); popId = null; }
  $('#nav').style.display = $('#fade').style.display = t?.v === 'edit' || side ? 'none' : ''; lens.draw(); back_(); // the menu may have been hidden while the screen changed size
}
let gridAt = {}; // where a sheet was scrolled to
let bgNow; // a tiny blurred copy of a poster, stretched behind the page: looks like heavy blur and costs nothing while scrolling
function back_() {
  const t = top_(), pick = { Home: 'Nine Tides', Watched: S.watched ? 'Umbrella for Two' : 'Storm Courier', 'To Watch': S.want ? 'The Color of Rain' : 'Neon Pilgrims', Dramas: 'The Baker Upstairs', Manga: 'The Harbor Witch', Settings: 'Kitsune Express' }[tab];
  const src = !DB.set.back ? '' : t?.v === 'sheets' ? DB.items.find(i => i.name === pick)?.img : t?.v === 'naruto' ? DB.items.find(i => i.guide)?.img : t ? (t.v === 'edit' ? D : item(t.id))?.img || '' : DB.items.find(i => i.name === pick)?.img || DB.items.find(i => i.img)?.img;
  if (src === bgNow) return; bgNow = src; const bg = $('#bg'), layer = u => { const e = document.createElement('i'); e.style.cssText = `opacity:0;${u ? `background-image:url(${u})` : ''}`; bg.append(e); e.offsetWidth; e.style.opacity = ''; [...bg.children].slice(0, -1).forEach(x => { x.style.opacity = 0; setTimeout(() => x.remove(), 650); }); };
  if (!src) return layer(''); const im = new Image(); im.onload = () => { if (bgNow !== src) return; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 72; c.height = 156; x.filter = 'blur(11px) saturate(1.5) brightness(.55)'; x.drawImage(im, -24, -24, 120, 204); layer(c.toDataURL()); }; im.src = src;
}
let rootY = 0; const backY = () => (top_() || { y: rootY }).y;
const go = v => { const t = top_(); if (t) t.y = scrollY; else rootY = scrollY; stack.push(v); render(1); };
function back() {
  if (document.body.classList.contains('up')) { shut(); return true; }
  if (stack.length) { if (stack.pop().v === 'edit') D = null; render(1, backY()); return true; }
  if (tab !== 'Home') { pickTab('Home'); return true; } return false;
}
function pickTab(n) { const was = peek.open; peek.shut(); if (tab === n && !stack.length && !was) return scrollTo({ top: 0, behavior: 'smooth' }); tab = n; stack = []; D = null; drawNavTo(n); render(1); }
const drawNavTo = n => lens.move(NAV().indexOf(n));
/** The glass bubble of the bottom menu. It holds its own red, magnified copy of the icons, and the plain icons are cut away under it,
 *  so it looks like one lens sliding over them. x = place, up = how far it is lifted; both are springs. */
const lens = {
  x: 0, v: 0, to: 0, up: 0, vu: 0, goal: 0, held: false, on: 0,
  move(to, held = false) { this.to = to; this.held = held; this.goal = held ? 1 : 0; if (!held && Math.abs(to - this.x) > .6) this.up = Math.max(this.up, .35); if (!DB.set.bounce || matchMedia('(prefers-reduced-motion:reduce)').matches) { this.x = to; this.up = this.goal; this.v = this.vu = 0; this.draw(); } else if (!this.on) { this.t = 0; this.on = requestAnimationFrame(t => this.tick(t)); } },
  tick(t) {
    let dt = this.t ? Math.min(.05, (t - this.t) / 1000) : 1 / 60; this.t = t;
    for (; dt > 0; dt -= .004) { const h = Math.min(dt, .004), [k, c] = this.held ? [1100, 58] : [260, 23]; this.v += (k * (this.to - this.x) - c * this.v) * h; this.x += this.v * h; this.vu += (300 * (this.goal - this.up) - 24 * this.vu) * h; this.up += this.vu * h; }
    const rest = !this.held && Math.abs(this.to - this.x) < .002 && Math.abs(this.v) < .02 && Math.abs(this.goal - this.up) < .004 && Math.abs(this.vu) < .04;
    if (rest) { this.x = this.to; this.up = this.goal; this.v = this.vu = 0; } this.draw(); this.on = rest ? 0 : requestAnimationFrame(t => this.tick(t));
  },
  draw() {
    const nav = $('#nav'), W = nav.clientWidth; if (!W || !$('#nav .drop')) return; // hidden, on the Edit page
    const H = nav.clientHeight, n = +nav.style.getPropertyValue('--n'), w = (W - 12) / n, h = H - 10, pull = Math.min(.26, Math.abs(this.v) * .022);
    const sx = 1 + .16 * this.up + pull, sy = 1 + .24 * this.up - pull * .55, m = 1 + .2 * this.up, cx = 6 + (this.x + .5) * w, r = Math.min(29, w / 2), rx = r * sx, ry = r * sy, a = w * sx / 2, b = h * sy / 2, y = H / 2;
    $('#nav .drop').style.transform = `translateX(${this.x * w}px) scale(${sx},${sy})`; nav.style.setProperty('--up', Math.max(0, Math.min(1, this.up)));
    $('#nav .copy').style.transform = `translate(${w / 2}px,${h / 2}px) scale(${m / sx},${m / sy}) translate(${-(this.x + .5) * w}px,${-h / 2}px)`;
    const arc = (x, y) => `A${rx} ${ry} 0 0 1 ${x} ${y}`;
    $('#nav .base').style.clipPath = `path(evenodd,"M-40 -40H${W + 40}V${H + 40}H-40ZM${cx - a + rx} ${y - b}H${cx + a - rx}${arc(cx + a, y - b + ry)}V${y + b - ry}${arc(cx + a - rx, y + b)}H${cx - a + rx}${arc(cx - a, y + b - ry)}V${y - b + ry}${arc(cx - a + rx, y - b)}Z")`;
  }
};
addEventListener('resize', () => { if (innerWidth !== W0) { W0 = innerWidth; render(); if (turnY !== null) scrollTo(0, turnY); turnY = null; } lens.draw(); }); // the phone turned: names are fitted to the width

let toastT; function toast(t, undo) { $('#toast').innerHTML = `<span>${esc(t)}</span>${undo ? '<b data-a=undo>Undo</b>' : ''}`; $('#toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), undo ? 5000 : 3500); }
function sheet(h) { $('#sheet').innerHTML = h; $('#sheet').scrollTop = 0; $('#toast').classList.remove('on'); document.body.classList.add('up'); }
function shut() { document.activeElement?.blur?.(); document.body.classList.remove('up'); }
let RL; const relKeep = () => { RL.name = $('#rn').value.replace(/\s+/g, ' ').trim(); RL.from = $('#ra').value.trim(); if ($('#rb')) RL.to = $('#rb').value.trim(); };
function relSheet() {
  RL.from ??= when(RL.a); RL.to ??= when(RL.b); const box = (id, t, v, ph) => `<div class=g><div class=lb>${t}</div><input class=txt id=${id} value="${esc(v)}" placeholder="${ph}" autocomplete=off></div>`;
  sheet(`<h1 style="font-size:26px;margin-bottom:14px">${RL.n < 0 ? 'Add a release' : 'Edit this release'}</h1>${box('rn', 'Name', RL.name, 'Season 3')}<div class=lb style="margin-top:13px">Status</div><div class=ch>${Object.values(REL_ST).map(s => `<button class="${RL.s === s ? 'on' : ''}" data-a=relSt data-v="${s}" style="${pc(s)}"><i class=dot></i>${s}</button>`).join('')}</div>
    <div class=r style="margin-top:13px">${box('ra', RL.m ? 'Release date' : 'Starts', RL.from, 'Oct 2027')}${RL.m ? '' : box('rb', 'Ends', RL.to, 'Mar 2028')}</div><div class=row style="margin-top:6px"><b>It is a movie</b><button class="sw ${RL.m ? 'on' : ''}" data-a=relM aria-label="Movie"></button></div>
    <div class=r style="margin-top:12px">${btn('Cancel', 'shut', '', 'q')}${btn('Save', 'relSave', '', 'g')}</div>${RL.n < 0 ? '' : '<button data-a=relDel style="display:block;margin:12px auto 0;padding:8px 20px;color:#ff9a9f;font:700 16px G">Remove this row</button>'}`);
}
let yes; function ask(t, d, ok, fn) { yes = fn; sheet(`<h1 style="font-size:26px">${esc(t)}</h1><div class=mu style="margin:8px 0 18px;font-size:16px">${esc(d)}</div><div class=r>${btn('Cancel', 'shut', '', 'q g')}${btn(ok, 'yes', '', 'g')}</div>`); }

/** Says so when a typed number can only be reached with Skip episodes. */
const tooMany = (d, old) => { if (!old?.gd || !(d.seen > (old.seen || 0))) return; const m = most({ ...d, seen: old.seen }), n = d.total - m; if (d.seen > m) return `${n} ${n > 1 ? 'episodes are' : 'episode is'} marked Skip, so the highest is ${m}.`; };
/** The title is in the other list too: says so, then keeps it only in Watched. */
const oneOnly = (d, fn) => d.list === 'want' ? ask('Already in Watched', `${d.name} is in your Watched list. It stays there and is not kept in To Watch.`, 'Keep in Watched', fn) : ask('Already in To Watch', `${d.name} is in your To Watch list. It will be kept only in Watched.`, 'Keep in Watched', fn);
function showWatched(i) { if (stack[0]?.v === 'sheets') return render(); stack = []; tab = 'Watched'; S.watched = +(i.kind === 'romance'); S.status = 'All'; drawNavTo(tab); go({ v: 'item', id: i.id }); }
const partSum = i => { i.seen = sum(i.parts, p => p.done && p.total); i.total = sum(i.parts, p => p.total); i.t = Date.now(); };
// ---- what taps do
const val = k => numIn(document.querySelector(`#sheet .step[data-k=${k}] input`)?.value);
const A = {
  back, shut, yes() { shut(); yes(); }, undo() { if (undoTo) { DB = JSON.parse(undoTo); undoTo = null; store(); render(); $('#toast').classList.remove('on'); } },
  show: v => go({ v: 'item', id: +v }), naruto(k) { const n = nextEp(); S.naruto = k ? +k : +(n?.k !== 'naruto'); go({ v: 'naruto' }); if (n && S.naruto === +(n.k !== 'naruto')) requestAnimationFrame(() => { $('#arc' + arcOf(n.k, n.e))?.scrollIntoView({ block: 'center' }); }); },
  status(v) { S.status = v; render(); },
  plus(v) { const [id, n] = v.split(',').map(Number), i = item(id); if (i.list === 'manga' && i.seen == null) return A.chapter(id); if (i.total && i.seen >= i.total) return toast(`All ${i.total} ${word(i)} are done.`); popId = id; const was = i.status; act('', () => addTo(i, n)); toast(`${i.name}: ${item(id).seen}${item(id).status !== was ? ', now ' + item(id).status : ''}`, true); },
  addN: v => A.plus(v + ',' + DB.set.addN),
  season(v) { const [id, k] = v.split(',').map(Number), t = top_(); if (item(id).guide) return A.naruto(String(k)); t.season = t.season === k ? undefined : k; render(); },
  epi(v) { const [id, k, j] = v.split(',').map(Number); act('', () => { const i = item(id), e = epsOf(i), a = [...e[k]]; a[j] = a[j] === '1' ? '0' : '1'; e[k] = a.join(''); setEps(i, e); }); },
  epAll(v) { const [id, k] = v.split(',').map(Number), on = epsOf(item(id))[k].includes('0'); act(`Season ${k + 1} ${on ? 'watched' : 'not watched'}`, () => { const i = item(id), e = epsOf(i); e[k] = (on ? '1' : '0').repeat(e[k].length); setEps(i, e); }); },
  seasonEdit(v) { const [id, k] = v.split(',').map(Number), i = item(id), e = epsOf(i); sheet(`<h1 style="font-size:26px">${k < 0 ? 'Add season ' + (e.length + 1) : 'Season ' + (k + 1)}</h1><div class=row style="margin-top:10px"><b>Episodes</b>${step('scount', k < 0 ? 12 : e[k].length)}</div><div class=lb style="margin-top:12px">Short name, if you want one</div><input class=txt id=sn maxlength=20 value="${esc(k < 0 ? '' : i.sNotes?.[k + 1])}" placeholder="Part 2" autocomplete=off><div class=r style="margin-top:16px">${btn('Cancel', 'shut', '', 'q')}${btn(k < 0 ? 'Add season' : 'Save', 'seasonSave', v, 'g')}</div>${k < 0 ? '' : `<button data-a=seasonDel data-v="${v}" style="display:block;margin:12px auto 0;padding:8px 20px;color:#ff9a9f;font:700 16px G">Remove this season</button>`}`); },
  seasonSave(v) {
    const [id, k] = v.split(',').map(Number), n = val('scount'), name = $('#sn').value.trim(); if (n === undefined || n > 2000) return toast('Type the number of episodes, up to 2000.');
    shut(); act(k < 0 ? 'Season added' : 'Saved', () => { const i = item(id), e = epsOf(i), j = k < 0 ? e.length : k; e[j] = (e[j] || '').slice(0, n).padEnd(Math.round(n), '0'); setEps(i, e); i.sNotes = { ...i.sNotes, [j + 1]: name }; if (!name) delete i.sNotes[j + 1]; top_().season = j; });
  },
  seasonDel(v) { const [id, k] = v.split(',').map(Number); shut(); top_().season = undefined; act(`Season ${k + 1} removed`, () => dropSeason(item(id), k)); },
  partEdit(v) { const [id, n] = v.split(',').map(Number), p = item(id).parts[n] || { name: '', total: 12 }; sheet(`<h1 style="font-size:26px;margin-bottom:14px">${n < 0 ? 'Add a part' : 'Edit this part'}</h1><div class=lb>Name</div><input class=txt id=pn value="${esc(p.name)}" autocomplete=off><div class=row style="margin-top:8px"><b>Episodes</b>${step('pcount', p.total)}</div><div class=row><b>It is a movie</b><button class="sw ${p.type === 'Movie' ? 'on' : ''}" id=pm data-a=pmovie aria-label="Movie"></button></div><div class=r style="margin-top:14px">${btn('Cancel', 'shut', '', 'q')}${btn('Save', 'partSave', v, 'g')}</div>${n < 0 ? '' : `<button data-a=partDel data-v="${v}" style="display:block;margin:12px auto 0;padding:8px 20px;color:#ff9a9f;font:700 16px G">Remove this part</button>`}`); },
  pmovie() { $('#pm').classList.toggle('on'); },
  partSave(v) { const [id, n] = v.split(',').map(Number), name = $('#pn').value.trim(), total = Math.round(val('pcount') || 0), film = $('#pm').classList.contains('on'); if (!name) return toast('Type the name first.'); shut(); act('Saved', () => { const i = item(id), p = n < 0 ? {} : i.parts[n]; Object.assign(p, { name, total: film ? total || 1 : total, type: film ? 'Movie' : p.type === 'Movie' || !p.type ? 'Season-1' : p.type }); if (n < 0) i.parts.push(p); partSum(i); }); },
  partDel(v) { const [id, n] = v.split(',').map(Number); if (item(id).parts.length < 2) return toast('The last part stays. Delete the whole title in Edit.'); shut(); act('Part removed', () => { const i = item(id); i.parts.splice(n, 1); partSum(i); }); },
  // the places for "Where I watched it"
  places() { sheet(`<h1 style="font-size:26px">Where I watched it</h1><div class=mu style="margin:5px 0 10px">You choose one of these on the Edit page of an anime or drama.</div>${DB.set.places.map((p, n) => `<div class=row><b class=raw>${esc(p)}</b><button data-a=placeDel data-v=${n} style="padding:7px 10px;color:#ff9a9f;font:700 15px G">Delete</button></div>`).join('') || '<div class=mu>No places yet.</div>'}<div class=r style="margin-top:14px"><input class="txt g" id=pl maxlength=30 placeholder="Add an app or website" aria-label="New place" autocomplete=off>${btn('Add', 'placeAdd')}</div>${btn('Close', 'shut', '', 'q', 'width:100%;margin-top:12px')}`); },
  placeAdd() { const n = $('#pl').value.replace(/\s+/g, ' ').trim(); if (!n) return toast('Type the name first.'); if (DB.set.places.some(p => p.toLowerCase() === n.toLowerCase())) return toast('This place is already in the list.'); act('', () => DB.set.places = [...DB.set.places, n]); A.places(); },
  placeDel(n) { const p = DB.set.places[n]; act(p + ' removed', () => DB.set.places = DB.set.places.filter((_, k) => k !== +n)); shut(); }, // titles that already have it keep it
  dwhere(p) { if (D.where === p) delete D.where; else D.where = p; render(); },
  setStatus(v) { const i = item(v), l = i.list === 'manga' ? MSTAT : i.list === 'want' ? ['To Watch', i.movie ? 'Watched' : 'Watching'] : i.list === 'anime' && !i.guide && top_()?.v === 'sheets' ? [...STAT, 'To Watch'] : STAT; sheet(`<h1 style="font-size:26px">Status</h1>${l.map(k => `<button class="lab ${(i.list === 'want' ? 'To Watch' : i.status) === k ? 'on' : ''}" data-a=doStatus data-v="${i.id},${k}" style="${pc(k)}"><i></i><b class=g>${k}</b></button>`).join('')}`); },
  doStatus(v) {
    const [id, s] = v.split(','), i = item(id), out = i.list === 'want', to = s === 'To Watch'; shut();
    if (out || to) { if (out && to) return; if (out && twin(i)) return oneOnly(i, () => { let k; act('Kept only in Watched', () => k = put(item(id))); showWatched(k); }); const no = wrong({ ...i, list: out ? 'anime' : 'want' }); return no ? toast(no) : act(out ? i.movie ? 'Moved to Watched. Add its time in Time Spent, Movie hours.' : 'Moved to Watched' : 'Moved to To Watch', () => (out ? toWatched : toWant)(item(id))); }
    act('Status is ' + s, () => { item(id).status = s; item(id).t = Date.now(); });
  },
  // one row of Release Status: RL is the copy being edited, n = -1 is a new row
  rel(v) { const [id, n] = v.split(',').map(Number), m = item(id).rel?.[n]; RL = m ? { ...m, id, n } : { id, n, s: 'Coming', a: '', b: '' }; RL.name = m ? m.n : ''; relSheet(); },
  relSt(s) { relKeep(); RL.s = s; relSheet(); }, relM() { relKeep(); RL.m = !RL.m; relSheet(); },
  relSave() {
    relKeep(); const a = ymIn(RL.from), b = RL.m ? '' : ymIn(RL.to); if (!RL.name) return toast('Type the name first.'); if (a === null || b === null) return toast('Type dates like Oct 2027, or only 2027.'); if (a && b && b < a) return toast('The end is before the start.');
    const { id, n } = RL, row = { n: RL.name, s: RL.s, a, b }; if (RL.m) row.m = 1; shut(); act('Saved', () => { const i = item(id); i.rel = [...(i.rel || [])]; if (n < 0) i.rel.push(row); else i.rel[n] = row; i.relMine = true; i.t = Date.now(); });
  },
  relDel() { const { id, n } = RL; shut(); act('Row removed', () => { const i = item(id); i.rel = i.rel.filter((_, k) => k !== n); i.relMine = true; i.t = Date.now(); }); },
  part(v) { const [id, n] = v.split(',').map(Number); act('', () => { const i = item(id), p = i.parts[n]; p.done = !p.done; partSum(i); if (i.list === 'anime' && i.parts.every(p => p.done)) i.status = 'Done'; }); },
  begin(v) { if (twin(item(v))) return A.doStatus(v + ',Watching'); const i = item(v), film = i.movie; act('', () => toWatched(i)); stack.pop(); tab = 'Watched'; S.watched = +(i.kind === 'romance'); S.status = 'All'; drawNavTo(tab); go({ v: 'item', id: i.id }); toast(film ? 'Moved to Watched. Add its time in Settings, Movie hours.' : 'Moved to Watched', true); },
  start(v) { const i = item(v); sheet(`<div class=r style="gap:15px;align-items:flex-end">${I(i, 88, 126, 'border-radius:18px;border:1px solid #ffffff59')}<div class=g><div class=mu>Before you start</div><h1 style="font-size:${i.name.length > 18 ? 24 : 30}px;margin-top:3px">${esc(i.name)}</h1></div></div>
    <div class=card style="margin-top:14px;padding:4px 14px"><div class=row><b>Minutes per episode</b>${step('smin', i.min || DB.set.dramaMin)}</div><div class=row><b>Total episodes</b>${step('stot', i.total, '0')}</div></div><div class="card ctr" style="margin-top:9px;padding:12px"><span class=num id=fin></span> <span class=mu>to finish it</span></div><div class=r style="margin-top:12px">${btn('Cancel', 'shut', '', 'q')}${btn('Start watching', 'doStart', i.id, 'g')}</div>`); fin(); },
  doStart(v) { const m = val('smin'), t = val('stot'); if (!m) return toast('Type the minutes in one episode.'); shut(); act('Started. Enjoy it!', () => Object.assign(item(v), { min: m, total: t || undefined, status: 'On Going', t: Date.now() })); if (tab === 'Dramas') { S.dlist = 0; if (!stack.length) render(1); } },
  read(v) { act('Moved to Reading', () => Object.assign(item(v), { status: 'Reading', seen: item(v).seen || 0, t: Date.now() })); S.manga = 0; render(); },
  chapter(v) { const i = item(v); sheet(`<h1 style="font-size:26px">Which chapter are you on?</h1><div class=mu style="margin:6px 0 14px">${esc(i.name)}, ${outNow(i)}</div>${step('chap', i.seen, 'Type it')}<div class=r style="margin-top:14px">${btn('Cancel', 'shut', '', 'q')}${btn('Save', 'doChapter', i.id, 'g')}</div>`); },
  doChapter(v) { const n = val('chap'), i = item(v); if (n === undefined) return toast('Type the chapter number first.'); if (i.total && n > i.total) return toast(`Only ${i.total} chapters are out. Change that in Edit first.`); shut(); popId = +v; act('Saved', () => { i.seen = 0; addTo(i, Math.round(n)); }); },
  filter() { const k = ['shonen', 'romance'][S.want], l = of('want', k), n = l.filter(i => !S.topics.length || TOPICS[k].some(t => S.topics.includes(t[0]) && t[1](i))).length; sheet(`<div class="r b"><h1 style="font-size:28px">Filter</h1><b class=mu data-a=topic style="padding:8px">Clear</b></div><div class=lb style="margin-top:12px">What are you in the mood for?</div><div class=ch>${TOPICS[k].map(([t, f]) => `<button class="${S.topics.includes(t) ? 'on' : ''}" data-a=topic data-v="${t}">${t} <b style="opacity:.6">${l.filter(f).length}</b></button>`).join('')}</div>${btn(`Show ${n} anime`, 'shut', '', '', 'width:100%;margin-top:20px')}`); },
  topic(v) { S.topics = !v ? [] : S.topics.includes(v) ? S.topics.filter(t => t !== v) : [...S.topics, v]; render(); const y = $('#sheet').scrollTop; A.filter(); $('#sheet').scrollTop = y; },
  // edit
  edit(v) { D = JSON.parse(JSON.stringify(item(v))); go({ v: 'edit' }); },
  add(l) { D = { list: l, kind: l === 'manga' ? 'manga' : l === 'drama' ? 'kc'[S.dramas] : ['shonen', 'romance'][l === 'want' ? S.want : S.watched], name: '', seen: 0, ...(l === 'want' ? {} : { status: l === 'manga' ? 'To Read' : 'About To' }) }; go({ v: 'edit' }); },
  dstat(v) { D.status = v; render(); }, fin() { D.release = D.release === 'Finished' ? 'Still coming out' : 'Finished'; render(); }, dmovie() { D.movie = !D.movie; render(); },
  nudge(v) { D.rating = snap((D.rating || (v > 0 ? .9 : 1.1)) + +v); render(); }, norate() { delete D.rating; render(); },
  saveEdit(sure) {
    D.name = D.name.replace(/\s+/g, ' ').trim(); const no = wrong(D) || tooMany(D, item(D.id)); if (no) return toast(no);
    const both = twin(D); if (both && sure !== true) return oneOnly(D, () => A.saveEdit(true));
    const d = D, fresh = !d.id; for (const k in d) if (d[k] === '' || d[k] === null) delete d[k]; d.t = Date.now(); D = null; stack.pop();
    if (d.pending) { delete d.pending; } if (d.epsText && d.total !== item(d.id)?.total) delete d.epsText;
    const y = backY(); let kept; act(both ? 'Kept only in Watched' : fresh ? 'Added' : 'Saved', () => kept = put(d)); 
    if (both) return showWatched(kept); if (fresh) { if (d.list === 'anime') { S.watched = +(d.kind === 'romance'); S.status = 'All'; } if (d.list === 'want') { S.want = +(d.kind === 'romance'); S.topics = []; } if (d.list === 'drama') { S.dramas = +(d.kind === 'c'); dramaTab(d.status); } if (d.list === 'manga') S.manga = MSTAT.indexOf(d.status); go({ v: 'item', id: d.id }); } else render(1, y);
  },
  del(v) { const i = item(v), f = () => { stack = []; D = null; act(i.name + ' deleted', () => DB.items = DB.items.filter(x => x !== i)); }; DB.set.ask ? ask('Delete this?', `${i.name} and its numbers will be removed from your list.`, 'Delete', f) : f(); },
  // Naruto
  ep(v) { const k = ['naruto', 'shippuden'][S.naruto], on = !saw(k, v); act('', () => mark(k, [+v], on)); }, next() { const x = nextEp(); S.naruto = +(x.k === 'shippuden'); act(`Episode ${x.e} watched`, () => mark(x.k, [x.e], true)); },
  label(n) { const k = ['naruto', 'shippuden'][S.naruto], a = G(k).arcs[n], l = labelOf(k, n), all = a.eps.every(e => saw(k, e)), c = a.eps.length; sheet(`<h1 style="font-size:25px">${esc(a.name)}</h1><div class=mu style="margin:4px 0 12px">Episodes ${a.eps[0]} to ${a.eps.at(-1)}</div>${Object.keys(LB).map(x => `<button class="lab ${x === l ? 'on' : ''}" data-a=doLabel data-v="${n},${x}" style="${lbc(x)}"><i></i><div class=g><b>${LB[x][0]}</b><span class="s mu">${x === 'w' ? (all ? 'Tap to unmark ' : 'Marks ') + (c > 1 ? `all ${c} episodes` : 'this episode') : LB[x][2]}</span></div>${x === l ? svg('Watched') : ''}</button>`).join('')}`); },
  doLabel(v) { const [n, x] = v.split(','), k = ['naruto', 'shippuden'][S.naruto], a = G(k).arcs[n]; shut(); act(x === 'w' ? '' : 'Label is ' + LB[x][0], () => { if (x === 'w') mark(k, a.eps, !a.eps.every(e => saw(k, e))); else { if (x === 'goal') for (const q in DB.guide) for (const m in DB.guide[q].labels) if (DB.guide[q].labels[m] === 'goal') delete DB.guide[q].labels[m]; DB.guide[k].labels[n] = x; } }); },
  // guides, chapters, sheets
  guide(v) { const i = item(v); if (!epsOf(i).join('')) return toast('Set the total episodes on the Edit page first.'); if (!i.gd) act('Guide made', () => i.gd = []); go({ v: 'guide', id: i.id }); requestAnimationFrame(() => $('#page .nx')?.scrollIntoView({ block: 'center' })); },
  guideOff(v) { ask('Turn this guide off?', 'Your arcs and labels in it are removed. The watched episodes stay.', 'Turn off', () => { stack.pop(); act('Guide turned off', () => { const i = item(v); i.eps = epsOf(i); delete i.gd; }); }); },
  gseason(k) { top_().season = +k; render(); },
  gnext(v) { const x = nextOf(item(v)); top_().season = x.s; act(`Episode ${x.e} watched`, () => { const i = item(v), e = epsOf(i); e[x.s] = e[x.s].slice(0, x.e - 1) + '1' + e[x.s].slice(x.e); setEps(i, e); }); },
  gl(v) { const [id, s, a, b] = v.split(',').map(Number), i = item(id), q = blocks(i, s).find(x => x.a === a), all = !epsOf(i)[s].slice(a - 1, b).includes('0'), c = b - a + 1, D2 = { c: LB.c[2], g: LB.g[2], b: 'Next up jumps over it', w: `${all ? 'Unmarks' : 'Marks'} ${c > 1 ? `all ${c} episodes` : 'this episode'}` }; sheet(`<h1 style="font-size:25px">${esc(q?.n || (c > 1 ? `Episodes ${a} to ${b}` : 'Episode ' + a))}</h1><div class=mu style="margin:4px 0 12px">${q?.n ? `Episodes ${a} to ${b}` : q?.t === 'f' ? 'This is filler. You choose.' : 'What are these?'}</div>${Object.keys(D2).map(x => { const on = x === 'w' ? all : !all && (q?.l || q?.t) === x; return `<button class="lab ${on ? 'on' : ''}" data-a=doGl data-v="${v},${x}" style="${lbc(x)}"><i></i><div class=g><b>${GL[x][0]}</b><span class="s mu">${D2[x]}</span></div>${on ? svg('Watched') : ''}</button>`; }).join('')}${btn('Change episodes or name', 'arcEdit', v, 'q', 'width:100%;margin-top:12px')}`); },
  doGl(v) { const p = v.split(','), x = p.pop(), [id, s, a, b] = p.map(Number); shut(); act(x === 'w' ? '' : 'Label is ' + GL[x][0], () => { const i = item(id); if (x !== 'w') return setBlock(i, { s, a, b, n: blocks(i, s).find(q => q.a === a)?.n, l: x }); const e = epsOf(i), on = e[s].slice(a - 1, b).includes('0'); e[s] = e[s].slice(0, a - 1) + (on ? '1' : '0').repeat(b - a + 1) + e[s].slice(b); setEps(i, e); }); },
  arcEdit(v) { const [id, s, a, b] = v.split(',').map(Number), i = item(id), len = epsOf(i)[s]?.length, q = a && blocks(i, s).find(x => x.a === a), x = nextOf(i), from = a || (x?.s === s ? x.e : 1); if (!len) return toast('Add the episodes on the anime page first.'); sheet(`<h1 style="font-size:26px;margin-bottom:14px">${a ? 'Change this part' : 'Add an arc'}</h1><div class=lb>Name</div><input class=txt id=an maxlength=60 value="${esc(q ? q.n : '')}" placeholder="For example: Elf Arc" autocomplete=off><div class=row style="margin-top:8px"><b>First episode</b>${step('from', from)}</div><div class=row><b>Last episode</b>${step('to', b || Math.min(len, from + 11))}</div><div class="s mu">Season ${s + 1} has ${len} episodes.</div><div class=r style="margin-top:14px">${btn('Cancel', 'shut', '', 'q')}${btn('Save', 'arcSave', v, 'g')}</div>${q?.own ? `<button data-a=arcDel data-v="${v}" style="display:block;margin:12px auto 0;padding:8px 20px;color:#ff9a9f;font:700 16px G">Remove this arc</button>` : ''}`); },
  arcSave(v) { const [id, s, a, b] = v.split(',').map(Number), i = item(id), len = epsOf(i)[s].length, n = $('#an').value.replace(/\s+/g, ' ').trim(), f = Math.round(val('from') || 0), t = Math.round(val('to') || 0), q = a && blocks(i, s).find(x => x.a === a), l = q ? q.l : undefined; if (!n && !l) return toast('Type the name first.'); if (f < 1 || t > len || f > t) return toast(`Choose episodes from 1 to ${len}, the first one first.`); shut(); act('Saved', () => { if (q?.own) setBlock(i, { s, a, b }); setBlock(i, { s, a: f, b: t, n, l }); }); },
  arcDel(v) { const [id, s, a, b] = v.split(',').map(Number); shut(); act('Arc removed', () => setBlock(item(id), { s, a, b })); },
  chapters(v) { go({ v: 'chapters', id: +v }); }, cpart(k) { top_().part = +k; render(); },
  chap(v) { const [id, n] = v.split(',').map(Number), i = item(id), to = i.seen === n ? n - 1 : n; act(to ? 'Read up to ' + to : 'No chapters read', () => { i.seen = 0; addTo(i, to); }); },
  sheets() { go({ v: 'sheets' }); }, tabTo(k) { S.sheet = +k; render(); },
  turn() { const t = top_(); t.side = !t.side; render(1); },
  sheetSave() { if (!store()) return; const auto = DB.set.backup !== 'off'; if (auto) Phone.auto(packed()); toast(auto ? 'Saved, and the backup file is being updated.' : 'Saved. Automatic backup is off.'); },
  scol(v) { const [id, k] = v.split(','); return item(id).guide ? A.naruto(k) : A.seasonEdit(v); },
  rowAdd() { const [, l, x] = tabsNow()[S.sheet]; if (l === 'parts') return A.partEdit(x + ',-1'); const r = +(x === 'romance'); if (l === 'anime') S.watched = r; if (l === 'want') S.want = r; if (l === 'drama') S.dramas = +(x === 'c'); A.add(l); },
  nep(v) { const [s, e] = v.split(','); S.naruto = +s; A.ep(e); }, nlabel(v) { const [s, n] = v.split(','); S.naruto = +s; A.label(n); },
  cell(v) {
    const [id, f] = v.split(','), i = item(id), [, t, y] = COLS[i.list].find(c => c[0] === f), pick = (l, now) => l.map((x, n) => `<button class="lab ${x === now ? 'on' : ''}" data-a=cellPick data-v="${v},${n}" style="--pc:92 203 255"><i></i><b class="g raw">${esc(x)}</b></button>`).join('');
    if (f === 'seen' && i.guide) return toast('Naruto is counted from its guide.'); if (i.parts && (f === 'seen' || f === 'total')) return toast('This is counted from its parts.');
    if (y === 'h') return toast('Counted from Watched and Minutes.'); if (y === 's' || y === 'g') return A.setStatus(id); if (y === 'm') return act('', () => { if (i.movie) delete i.movie; else i.movie = true; i.t = Date.now(); });
    sheet(`<div class="${y === 'w' || y === 'f' ? '' : 'one'}"><h1 style="font-size:${fit(i.name, wide() - 30, 25)}px">${esc(i.name)}</h1><div class=mu style="margin:4px 0 14px">${t}</div>${y === 'w' ? pick(whereList(i), i.where || 'Not set') : y === 'f' ? pick(DONE2, i.release) : (y === 'n' || y === 'r' ? step(y === 'r' ? 'rate' : 'num', i[f], 'Not set') : f === 'story' ? `<textarea class=txt rows=6 id=cv>${esc(i[f])}</textarea>` : `<input class=txt id=cv value="${esc(i[f])}" autocomplete=off>`) + `<div class=r style="margin-top:14px">${btn('Cancel', 'shut', '', 'q')}${btn('Save', 'cellSave', v, 'g')}</div>`}</div>`);
  },
  cellPick(v) { const [id, f, n] = v.split(','), i = item(id), x = (f === 'where' ? whereList(i) : DONE2)[n]; shut(); act('Saved', () => { if (x === 'Not set') delete i[f]; else i[f] = x; i.t = Date.now(); }); },
  cellSave(v) {
    const [id, f] = v.split(','), i = item(id), y = COLS[i.list].find(c => c[0] === f)[2]; let x = y === 'n' ? val('num') : y === 'r' ? val('rate') : $('#cv').value.trim(); if (y === 'n' && x !== undefined) x = Math.round(x); if (y === 'r' && x !== undefined) x = snap(x); if (f === 'name') x = x.replace(/\s+/g, ' ');
    const no = wrong({ ...i, [f]: x }) || tooMany({ ...i, [f]: x }, i); if (no) return toast(no); if (f === 'name' && twin({ ...i, name: x })) return oneOnly({ ...i, name: x }, () => act('Kept only in Watched', () => put({ ...item(id), name: x, t: Date.now() }))); shut();
    act('Saved', () => { if (x === undefined || x === '') delete i[f]; else i[f] = x; if (f === 'total') delete i.epsText; i.t = Date.now(); });
  },
  // settings
  theme(v) { DB.set.theme = v; store(); look(); render(); },
  set(k) { const r = setting(k), o = r[5]; if (o === 'on') { DB.set[k] = !DB.set[k]; store(); look(); if (k === 'hideDramas') drawNav(); return render(); }
    sheet(`<h1 style="font-size:26px">${r[3]}</h1>${r[4] ? `<div class=mu style="margin-top:4px">${r[4]}</div>` : ''}<div style="height:8px"></div>${Array.isArray(o) ? o.map(([v, t], n) => `<button class="lab ${DB.set[k] === v ? 'on' : ''}" data-a=choose data-v="${k},${n}" style="--pc:92 203 255"><i></i><b class=g>${t}</b></button>`).join('') : `${step('num', DB.set[k])}<div class=r style="margin-top:14px">${btn('Cancel', 'shut', '', 'q')}${btn('Save', 'num', k, 'g')}</div>`}`); },
  choose(v) { const [k, n] = v.split(','); DB.set[k] = setting(k)[5][n][0]; shut(); store(); look(); render(); if (k === 'backup') autoBackup(); },
  num(k) { const o = setting(k)[5], n = val('num'); if (n === undefined || n < o.min || n > o.max) return toast(`Type a number from ${o.min} to ${o.max}.`); shut(); act('Saved', () => DB.set[k] = n); },
  backup() { Phone.save(`tsuzuku-backup-${new Date().toLocaleDateString('en-CA')}.json`, 'application/json', packed(), false); expecting = 'backup'; },
  restore() { expecting = 'restore'; Phone.open(); }, import() { expecting = 'import'; Phone.open(); },
  xlsx() { try { const b = xlsx(exportTabs()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); expecting = 'xlsx'; Phone.save('Tsuzuku.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', btoa(s), true); } catch (e) { toast('The Excel file could not be made.'); } },
  clear() { ask('Empty the whole list?', `All ${DB.items.length} titles and their numbers will be removed, and movie hours go back to 0. Your other settings stay.`, 'Remove all', () => act('The list is empty', empty_)); },
  seasonCheck: () => checkSeasons(), seasonAdd: n => tellSeason(n, true), seasonSkip: n => tellSeason(n, false), posters: () => missing(), poster: () => findPoster(), search: () => findPoster(true), take: n => takePoster(found[n]), gallery() { Phone.picture(newPic()); }
};
const DONE2 = ['Finished', 'Still coming out'], whereList = i => ['Not set', ...new Set([...DB.set.places, ...(i.where ? [i.where] : [])])];
const fin = () => { const h = (val('smin') || 0) * (val('stot') || 0) / 60; $('#fin').textContent = h ? n1(h) + ' hours' : '? hours'; $('#fin').style.color = 'var(--sky)'; };

// ---- backup files
let expecting = '';
function packed() { const posters = {}; DB.items.forEach(i => { if (i.img?.startsWith('c/')) posters[i.img.slice(2)] = Phone.posterData(i.img.slice(2)); }); return JSON.stringify({ ...DB, posters }); }
function saved() { if (expecting === 'backup') { Phone.keep('backed', String(Date.now())); render(); } toast(expecting === 'xlsx' ? 'Excel file saved. Open it with Google Sheets.' : 'Backup saved.'); }
function autoBackup() { const gap = { off: 0, daily: 864e5, weekly: 6048e5 }[DB.set.backup]; if (gap && Date.now() - (+Phone.get('auto') || 0) >= gap) Phone.auto(packed()); }
function autoSaved() { const n = String(Date.now()); Phone.keep('auto', n); Phone.keep('backed', n); if (tab === 'Settings' && !stack.length) render(); }
async function opened(b64) {
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  if (expecting === 'restore') {
    const d = readBackup(new TextDecoder().decode(bytes)); if (!d) return toast('This is not a Tsuzuku backup. Nothing was changed.');
    return ask('Restore this backup?', `It has ${d.items.length} titles. It replaces everything in the app now.`, 'Restore', () => { for (const [n, p] of Object.entries(d.posters || {})) if (p) Phone.setPoster(n, p); delete d.posters; act('Backup restored', () => DB = d); look(); drawNav(); });
  }
  let p, tabs; try { tabs = (await readXlsx(bytes)).filter(t => t[1].length); p = planImport(tabs); } catch { return toast('This Excel file could not be read. Nothing was changed.'); }
  if (!p.add.length && !p.edit.length) return toast(p.stray.length === tabs.length ? 'No list was found in this file.' : 'Nothing new was found in this file.');
  const show = l => l.slice(0, 12).map(x => `<div class=row><b style="font-size:15px">${esc(x[0])}</b><span class="s mu" style="text-align:right">${esc(x[1])}</span></div>`).join('') + (l.length > 12 ? `<div class="mu s" style="padding:8px 0">and ${l.length - 12} more</div>` : ''), W = { seen: 'watched', total: 'total', rating: 'rating', status: 'status' };
  yes = () => act(`${p.edit.length} changed, ${p.add.length} added`, () => applyImport(p));
  sheet(`<h1 style="font-size:26px">Bring these in?</h1><div class=mu style="margin:6px 0 10px">Nothing in the app gets deleted.</div>${p.edit.length ? `<div class=lb>${p.edit.length} will change</div><div class="card set">${show(p.edit.map(e => [e.name, Object.keys(e.to).slice(0, 2).map(k => `${W[k] || k} ${String(e.from[k] ?? 'empty').slice(0, 14)} → ${String(e.to[k]).slice(0, 14)}`).join(', ')]))}</div>` : ''}${p.add.length ? `<div class=lb style="margin-top:12px">${p.add.length} new</div><div class="card set">${show(p.add.map(a => [a.name, a.status || 'To watch']))}</div>` : ''}<div class=r style="margin-top:14px">${btn('Cancel', 'shut', '', 'q')}${btn('Bring in', 'yes', '', 'g')}</div>`);
}

// ---- online: only the title is sent
let netN = 0; const nets = {}, net = (fn, ...a) => new Promise(ok => { const id = 'n' + ++netN; nets[id] = ok; Phone[fn](id, ...a); });
function netDone(id, t) { nets[id]?.(t); delete nets[id]; }
const newPic = () => `p${Date.now()}-${++netN}.jpg`;
const GQL = 'id type format status episodes chapters title{romaji english} startDate{year month} endDate{year month} coverImage{extraLarge large} nextAiringEpisode{episode} relations{edges{relationType node{id type format}}}';
const gqlRaw = async (q, v) => { for (let k = 0; ; k++) { const t = await net('net', 'https://graphql.anilist.co', JSON.stringify({ query: q, variables: v })); if (t !== '429') return t; if (k > 1) return null; await new Promise(r => setTimeout(r, 61000)); } }; // 429: AniList allows only so many questions a minute
const gql = async (q, v) => { const t = await gqlRaw(q, v); if (!t) return null; try { return JSON.parse(t).data?.Page?.media; } catch { return null; } };
/** null = no internet. Otherwise a list of {name, year, img, thumb, more()}; more() reads the counts and dates of the chosen one. */
async function lookUp(name, list) {
  if (list === 'drama') {
    const t = await net('net', 'https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(name), null); if (!t) return null;
    return JSON.parse(t).map(x => x.show).filter(s => s.image).slice(0, 6).map(s => ({ name: s.name, year: (s.premiered || '').slice(0, 4), img: s.image.original, thumb: s.image.medium, more: async () => { const e = JSON.parse(await net('net', `https://api.tvmaze.com/shows/${s.id}/episodes`, null) || '[]'), m = e.map(x => x.runtime).filter(Boolean).sort((a, b) => a - b); return { total: e.length || undefined, min: m[m.length >> 1] || s.averageRuntime || undefined, rel: [{ n: s.name, s: s.status === 'Ended' ? 'Finished' : s.status === 'Running' ? 'Airing now' : 'Coming', a: (s.premiered || '').slice(0, 7), b: (s.ended || '').slice(0, 7) }] }; } }));
  }
  const manga = list === 'manga', m = await gql(`query($s:String){Page(perPage:6){media(search:$s,type:${manga ? 'MANGA' : 'ANIME'},sort:SEARCH_MATCH){${GQL}}}}`, { s: name }); if (!m) return null;
  return m.map(x => ({ name: named(x), year: x.startDate.year || '', img: x.coverImage.extraLarge, thumb: x.coverImage.large, more: async () => {
    if (manga) return { total: x.chapters || undefined, release: x.status === 'FINISHED' ? 'Finished' : 'Still coming out' };
    const all = new Map([[x.id, x]]); for (let k = 0; k < 6; k++) { const want = [...new Set([...all.values()].filter(n => n === x || n.format !== 'MOVIE').flatMap(n => relNext(n, n === x)))].filter(i => !all.has(i)); if (!want.length) break; const got = await gql(`query($i:[Int]){Page(perPage:50){media(id_in:$i){${GQL}}}}`, { i: want }); if (!got?.length) break; got.forEach(g => all.set(g.id, g)); }
    const s = x.format === 'MOVIE' ? {} : seasonsOf([...all.values()]); return { ani: x.id, total: s.total || x.episodes || undefined, seasons: s.seasons || undefined, eps: s.eps?.length ? s.eps : undefined, movie: x.format === 'MOVIE' || undefined, rel: relList([...all.values()]) };
  } }));
}
let found = [];
async function findPoster(typed) {
  const q = typed ? $('#pq').value.trim() : D.name.trim(); if (!q) return toast('Type the name first.');
  const page = b => sheet(`<h1 style="font-size:26px">Choose the right one</h1><div class=r style="margin:12px 0"><input class="txt g" id=pq value="${esc(q)}" aria-label="Name to search">${btn('Search', 'search')}</div>${b}${btn('Use a picture from my phone', 'gallery', '', 'q', 'width:100%;margin-top:12px')}`);
  page('<div class="mu ctr" style="padding:30px">Looking…</div>'); const me = D, r = await lookUp(q, D.list).catch(() => null); if (D !== me || !document.body.classList.contains('up')) return; found = r || [];
  page(!r ? empty('No internet right now. You can still use a picture from your phone.') : !r.length ? empty('Nothing found. Try the Japanese name.') : `<div class=po>${r.map((x, n) => `<button class=press data-a=take data-v=${n}><img src="${esc(x.thumb)}" alt=""><div class=s style="font-weight:700;margin-top:5px;line-height:1.2">${esc(x.name)}</div><div class="s mu">${x.year}</div></button>`).join('')}</div>`);
}
async function takePoster(x) {
  const me = D; shut(); toast('Getting it…'); const [pic, more] = await Promise.all([net('posterFrom', newPic(), x.img), x.more().catch(() => ({}))]); if (D !== me) return;
  if (!pic) return toast('The picture could not be downloaded.'); D.img = 'c/' + pic; if (!D.name) D.name = x.name; for (const k in more) if (more[k] !== undefined && (k === 'rel' ? !D.relMine : k === 'eps' ? !D.eps && !SEED.sizes[D.id] && D.list !== 'drama' : !D[k])) D[k] = more[k]; render(); toast('Poster and details filled in. Tap Save.');
}
// New seasons: every anime in Watched, asked in groups of 50. Nothing in the list changes until the user taps Add.
let NS = [], nsRun; const nsSheet = b => sheet(`<h1 style="font-size:26px;margin-bottom:12px">New seasons</h1>${b}${btn('Close', 'shut', '', 'q', 'width:100%;margin-top:14px')}`);
async function checkSeasons() {
  if (nsRun) return toast('Still looking.'); nsRun = 1; const wait_ = t => { if (document.body.classList.contains('up') && $('#ns')) $('#ns').textContent = t; };
  nsSheet('<div class="mu ctr" id=ns style="padding:30px">Looking…</div>');
  try {
    const l = of('anime').filter(i => !i.guide && !i.parts && !i.movie && SEED.ani[i.id] !== 0), all = new Map(), root = new Map(), lost = [], off = () => { if ($('#ns')) nsSheet(empty('No internet right now. Nothing was changed.')); else toast('No internet right now. Nothing was changed.'); };
    for (const i of l) { const a = i.ani || SEED.ani[i.id]; if (a) root.set(i.id, a); }
    const own = l.filter(i => !root.has(i.id)); // added by hand: found by their exact name
    for (let k = 0; k < own.length; k += 8) { const c = own.slice(k, k + 8), t = await gqlRaw(`query{${c.map((i, j) => `a${j}:Page(perPage:5){media(type:ANIME,sort:SEARCH_MATCH,search:${JSON.stringify(i.name)}){id title{romaji english}}}`).join(' ')}}`, {}); let d; try { d = JSON.parse(t).data; } catch { } if (!d) return off(); c.forEach((i, j) => { const m = d['a' + j]?.media.find(m => [m.title.english, m.title.romaji].some(x => x && norm(x) === norm(i.name))); if (m) root.set(i.id, m.id); else lost.push(i.name); }); }
    let want = [...new Set(root.values())]; const first = new Set(want);
    for (let k = 0; k < 9 && want.length; k++) {
      for (let j = 0; j < want.length; j += 50) { wait_(`Looking… ${all.size} found so far`); const got = await gql(`query($i:[Int]){Page(perPage:50){media(id_in:$i){${GQL}}}}`, { i: want.slice(j, j + 50) }); if (!got) return off(); got.forEach(m => all.set(m.id, m)); }
      const asked = new Set(want); want = [...new Set([...asked].flatMap(id => { const m = all.get(id); return m && (first.has(id) || m.format !== 'MOVIE') ? relNext(m, first.has(id)) : []; }))].filter(id => !all.has(id));
    }
    NS = []; for (const [id, r] of root) {
      const i = item(id), seen = new Set([r]), todo = [r]; if (!i) continue; while (todo.length) { const n = todo.pop(), m = all.get(n); if (m && (n === r || m.format !== 'MOVIE')) relNext(m, n === r).forEach(x => { if (!seen.has(x)) { seen.add(x); todo.push(x); } }); }
      const nodes = [...seen].map(x => all.get(x)).filter(Boolean), news = newSeasons(i, nodes); if (nodes.length) newRel(i, nodes, news); NS.push(...news.map(x => ({ id, x })));
    }
    store(); NS.lost = lost; if (!D && !stack.length) render(); if ($('#ns') && document.body.classList.contains('up')) seasonList(); else toast(NS.length ? `${NS.length} new. Tap Check for new seasons again to see them.` : 'No new seasons.');
  } finally { nsRun = 0; }
}
function seasonList() { nsSheet((NS.map(({ id, x }, n) => { const i = item(id); return i ? `<div class=card style="padding:11px;margin-bottom:9px"><div class=r>${I(i, 52, 72)}<div class=g><b style="font:800 17px/1.15 G">${esc(i.name)}</b><div class="s mu raw">${esc(x.n)}</div><div class=s>${x.part ? 'More of the last season' : 'Season ' + (epsOf(i).length + 1)}, ${x.eps || '?'} episodes · ${esc(x.s)}</div></div></div><div class=r style="margin-top:9px">${btn('Skip', 'seasonSkip', n, 'q g', 'padding:9px')}${btn('Add', 'seasonAdd', n, 'g', 'padding:9px')}</div></div>` : ''; }).join('') || empty('Everything in your list is up to date.')) + (NS.lost?.length ? `<div class="s mu" style="margin-top:8px">Not found by name: ${NS.lost.map(esc).join(', ')}</div>` : '')); }
function tellSeason(n, add) { const { id, x } = NS[n]; NS.splice(n, 1); act('', () => { const i = item(id); if (i) answerSeason(i, x, add); }); seasonList(); toast(add ? 'Added as not watched' : 'Skipped', true); }
function pictured(n) { shut(); if (!D) return; D.img = 'c/' + n; render(); }
let busy; async function missing() {
  const l = DB.items.filter(i => !i.img); if (busy) return; if (!l.length) return toast('Every title has a poster.'); busy = 1; let ok = 0;
  try { for (const [n, i] of l.entries()) { toast(`Looking for ${n + 1} of ${l.length}…`); const r = await lookUp(i.name, i.list).catch(() => []); if (!r) { toast('No internet right now.'); return; } if (!r[0]) continue; const pic = await net('posterFrom', newPic(), r[0].img), more = await r[0].more().catch(() => ({})), now = item(i.id); if (pic && now) { now.img = 'c/' + pic; if (more.rel && !now.rel) now.rel = more.rel; if (!now.total && more.total) now.total = more.total; ok++; store(); } } render(); toast(`${ok} of ${l.length} posters found. Check them, a name can match the wrong show.`); } finally { busy = 0; }
}

// ---- touch
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) A[t.dataset.a](t.dataset.v || '', t); else if (e.target.id === 'shade') shut(); });
const PICK = { watched: k => S.watched = k, want: k => { S.want = k; S.topics = []; }, dramas: k => { S.dramas = k; S.dlist = 0; }, dlist: k => S.dlist = k, manga: k => S.manga = k, naruto: k => S.naruto = k, dkind: k => D.kind = KINDS[D.list][k][0], gseason: k => top_().season = k };
/** Where a thing really is on the screen. Web engines before 128 measure inside a zoomed page without the zoom (text size). */
const box = el => { const r = el.getBoundingClientRect(), p = $('#page'), f = p.contains(el) ? innerWidth / p.getBoundingClientRect().width : 1; return { left: r.left * f, width: r.width * f }; };
let sl; // the glass drop under the finger: { el, n, k, x0, moved }
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.sl'); if (el) { const r = box(el); sl = { el, r, n: +getComputedStyle(el).getPropertyValue('--n'), x0: e.clientX, id: e.pointerId, moved: el.id === 'nav' }; if (el.id === 'nav') { el.setPointerCapture(e.pointerId); el.classList.add('drag'); slide(e.clientX); } return; }
  const st = e.target.closest('[data-st]'); if (st) { clearTimeout(hold); tapSt = st; let gap = 420; const again = () => { tapSt = null; bump(st); hold = setTimeout(again, gap = Math.max(45, gap * .8)); }; hold = setTimeout(again, 480); return; }
  const rt = e.target.closest('#rate'); if (rt) { rt.setPointerCapture(e.pointerId); rt.classList.add('drag'); rate = { el: rt, r: box(rt), log: [], was: D.rating }; rateTo(e); }
});
function slide(x) { const p = 6, w = (sl.r.width - 2 * p) / sl.n, at = Math.min(sl.n - 1, Math.max(0, (x - sl.r.left - p) / w - .5)); sl.k = Math.round(at); if (sl.el.id === 'nav') return lens.move(at, true); sl.el.style.setProperty('--v', at); sl.el.querySelectorAll('.o').forEach((o, j) => o.classList.toggle('on', j === sl.k)); }
document.addEventListener('pointermove', e => {
  if (sl && e.pointerId === sl.id) { if (!sl.moved && Math.abs(e.clientX - sl.x0) > 8) { sl.moved = true; sl.el.setPointerCapture(e.pointerId); sl.el.classList.add('drag'); } if (sl.moved) slide(e.clientX); }
  if (rate) rateTo(e);
});
function letGo(e, ok) {
  clearTimeout(hold); if (tapSt && ok) bump(tapSt); tapSt = null; // a scroll that starts on a number changes nothing
  if (sl && e.pointerId === sl.id) { const s = sl; sl = null; s.el.classList.remove('drag'); if (ok && !s.moved) { sl = s; slide(e.clientX); sl = null; } const nav = s.el.id === 'nav'; if (!ok || s.k === undefined) return nav ? drawNavTo(tab) : render(); if (nav) { lens.move(s.k); pickTab(NAV()[s.k]); } else { s.el.style.setProperty('--v', s.k); PICK[s.el.dataset.pick](s.k); const id = s.el.id; render(); if (id !== 'dk') scrollTo(0, 0); } }
  if (rate) { const g = rate, now = performance.now(), before = g.log.filter(x => now - x[0] > 110).at(-1); g.el.classList.remove('drag'); rate = null; if (!ok) { if (g.was) D.rating = g.was; else delete D.rating; } else if (before && Math.abs(before[1] - D.rating) <= .31) D.rating = before[1]; render(); } // a lifting finger rolls a little: keep the number it was resting on
}
document.addEventListener('pointerup', e => letGo(e, true)); document.addEventListener('pointercancel', e => letGo(e, false));
// ---- the bounce: a page pulled past its end stretches like rubber and springs back. Sideways it only stretches, it never changes the page.
const rub = {
  x: 0, y: 0, vx: 0, vy: 0, on: 0, k: 14, aim: null, // aim = [x or y, how far]: while the phone itself scrolls it reports the finger only now and then, so the page glides there
  stop() { cancelAnimationFrame(this.on); this.x = this.y = this.vx = this.vy = this.on = this.fling = 0; this.aim = null; this.draw(); },
  draw() { $('#page').style.transform = this.x || this.y ? `translate(${this.x}px,${this.y}px)` : ''; },
  home() { if (!this.on) { this.t = 0; this.on = requestAnimationFrame(t => this.tick(t)); } },
  tick(t) {
    let dt = this.t ? Math.min(.05, (t - this.t) / 1000) : 1 / 60; this.t = t;
    if (this.aim) { const [a, to] = this.aim; this[a] += (to - this[a]) * (1 - Math.exp(-dt * this.k)); this.draw(); return this.on = requestAnimationFrame(t => this.tick(t)); }
    for (; dt > 0; dt -= .004) { const h = Math.min(dt, .004); for (const a of 'xy') { this['v' + a] += (-230 * this[a] - 23 * this['v' + a]) * h; this[a] += this['v' + a] * h; } }
    const rest = Math.hypot(this.x, this.y) < .3 && Math.hypot(this.vx, this.vy) < 8; if (rest) return this.stop(); this.draw(); this.on = requestAnimationFrame(t => this.tick(t));
  }
};
const edge = (axis, d, inner) => inner.every(s => axis === 'x' ? (d > 0 ? s.scrollLeft < 1 : s.scrollLeft + s.clientWidth > s.scrollWidth - 1.5) : (d > 0 ? s.scrollTop < 1 : s.scrollTop + s.clientHeight > s.scrollHeight - 1.5)) && (axis === 'x' || (d > 0 ? scrollY < 1 : scrollY + innerHeight > document.documentElement.scrollHeight - 1.5));
let pull; // the finger on the page: { x, y, axis, o: where the stretch began, inner: scrolling boxes under it }
document.addEventListener('touchstart', e => {
  const el = e.target; rub.fling = 0; pull = null; if (e.touches.length > 1 || !DB.set.bounce || document.body.classList.contains('up') || matchMedia('(prefers-reduced-motion:reduce)').matches || el.closest?.('#nav,#dock,#toast,#intro,.sl,#rate,.step,input,textarea')) return;
  cancelAnimationFrame(rub.on); rub.on = 0; rub.aim = null; const p = e.touches[0]; rub.k = 14; pull = { x: p.clientX, y: p.clientY, inner: [el.closest('.tabs'), el.closest('.grid')].filter(Boolean), y0: scrollY };
}, { passive: true });
/** The finger moved. free = the page may still take this touch from the phone's own scrolling. Returns true when it did. */
function pulled(x, y, free) {
  if (!pull) return; const dx = x - pull.x, dy = y - pull.y;
  if (!pull.axis) { if (Math.hypot(dx, dy) < 5) return; pull.axis = Math.abs(dx) > 3 * Math.abs(dy) ? 'x' : 'y'; /* slanted is meant as up or down */ pull.o = pull.axis === 'x' ? pull.x : pull.y; }
  const a = pull.axis, at = a === 'x' ? x : y, d = at - pull.o, room = a === 'x' ? innerWidth : innerHeight;
  if (!free && a === 'y' && !pull.asked && (scrollY < innerHeight || scrollY + 2 * innerHeight > document.documentElement.scrollHeight)) { pull.asked = 1; Phone.follow(); } // near an end: during a scroll the engine reports the finger only 5 times a second, the phone itself tells every move
  if (!d || !edge(a, d, pull.inner)) { pull.o = at; rub.aim = null; if (rub[a]) rub.home(); return; }
  const to = Math.sign(d) * (1 - 1 / (Math.abs(d) * .55 / room + 1)) * room; rub.vx = rub.vy = 0; if (!free) { rub.aim = [a, to]; return rub.home(); }
  cancelAnimationFrame(rub.on); rub.on = 0; rub.aim = null; rub[a] = to; rub.draw(); return true;
}
document.addEventListener('touchmove', e => { if (e.touches.length < 2 && pulled(e.touches[0].clientX, e.touches[0].clientY, e.cancelable)) e.preventDefault(); }, { passive: false });
/** Dramas on Home: they come only when the page is pulled up at its end and held there for a second. A thin line fills up meanwhile, without a word. */
const peek = {
  open: false, y: null, t: 0,
  off() { clearTimeout(this.t); this.t = 0; this.y = null; document.body.classList.remove('peek'); }, shut() { this.off(); this.open = false; },
  move(y) {
    if (this.open || tab !== 'Home' || stack.length || DB.set.hideDramas || document.body.classList.contains('up')) return;
    if (scrollY + innerHeight < document.documentElement.scrollHeight - 2) return this.off(); this.y ??= y; const up = this.y - y;
    if (up < 50) { clearTimeout(this.t); this.t = 0; document.body.classList.remove('peek'); if (up < 0) this.y = y; } else if (up > 80 && (!this.t || Math.abs(y - this.at) > 15)) { this.at = y; clearTimeout(this.t); const c = document.body.classList; c.remove('peek'); document.body.offsetWidth; c.add('peek'); this.t = setTimeout(() => this.show(), 1000); } // moving on starts the second again
  },
  show() { this.off(); this.open = true; release(); $('#page').insertAdjacentHTML('beforeend', homeDramas()); scrollTo({ top: $('#dramas').offsetTop - 30, behavior: 'smooth' }); } // added, not redrawn: the finger is still on the page
};
document.addEventListener('touchstart', e => { peek.off(); if (e.touches.length === 1 && !e.target.closest?.('#nav,#sheet,#intro')) peek.on = true; else peek.on = false; }, { passive: true });
document.addEventListener('touchmove', e => { if (peek.on && e.touches.length === 1) peek.move(e.touches[0].clientY); else peek.off(); }, { passive: true });
for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, () => { peek.on = false; peek.off(); });
function follow(x, y) { if (peek.on) peek.move(y); if (pull) { rub.k = 45; pulled(x, y, false); } } // called by the phone
const release = () => { if (pull?.axis === 'y' && scrollY !== pull.y0) rub.fling = 1; pull = null; rub.aim = null; if (rub.x || rub.y) rub.home(); };
document.addEventListener('touchend', release); document.addEventListener('touchcancel', release);
{ let y = 0, t = 0, v = 0; addEventListener('scroll', () => { const n = performance.now(), dy = scrollY - y; if (n > t) v = dy / (n - t); y = scrollY; t = n; if (rub.fling && !pull && Math.abs(v) > .3 && edge('y', -v, [])) { rub.fling = 0; rub.vy = -Math.sign(v) * Math.min(900, Math.abs(v) * 450); rub.home(); } }, { passive: true }); }
let hold, rate, tapSt; const drawRate = () => { rate.el.style.setProperty('--v', (D.rating - 1) / 9); $('#rv').textContent = '★ ' + D.rating; };
function rateTo(e) { D.rating = snap(1 + 9 * (e.clientX - rate.r.left) / rate.r.width); rate.log.push([performance.now(), D.rating]); drawRate(); }
/** A number box changed: by its buttons or by typing. */
function numbers(box) { const k = box.dataset.k, raw = box.querySelector('input').value, v = numIn(raw);
  if (k === 'addN') { DB.set.addN = Math.max(1, Math.round(v || 1)); $('#addn').textContent = DB.set.addN; clearTimeout(numbers.t); numbers.t = setTimeout(store, 400); } else if (k === 'smin' || k === 'stot') fin(); else if (D && box.closest('#page')) { if (v === undefined) delete D[k]; else D[k] = Math.round(v); } }
function bump(u) { const box = u.closest('.step'), i = box.querySelector('input'), k = box.dataset.k, big = k === 'num' && setting('movieHours') && i.value.includes('.'); i.value = k === 'rate' ? snap((+i.value || 5) + u.dataset.st / 10) : Math.max(k === 'addN' ? 1 : 0, big ? Math.round((+i.value + +u.dataset.st) * 10) / 10 : Math.floor((numIn(i.value) ?? (+i.placeholder || 0)) + +u.dataset.st)); numbers(box); }
document.addEventListener('input', e => { const b = e.target.closest('.step'); if (b) numbers(b); else if (e.target.dataset.f && D) D[e.target.dataset.f] = e.target.value; });
document.addEventListener('focusin', e => { if (e.target.closest('.step')) e.target.select(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { if (e.target.id === 'pq') A.search(); e.target.blur(); } });
document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });

// ---- the opening: the strokes of the logo and the letters fly in, lock together, the burst pops out behind them, and it melts into the finished Home page
async function opening() {
  const el = $('#intro'); if (!el) return; sessionStorage.setItem('intro', 1);
  const pics = [...document.querySelectorAll('#page img')].slice(0, 6).map(i => i.src).concat([...document.querySelectorAll('.shelf button')].map(b => b.style.backgroundImage.slice(5, -2)));
  await Promise.race([Promise.all(pics.map(u => { const m = new Image(); m.src = u; return m.decode().catch(() => { }); })), new Promise(r => setTimeout(r, 900))]); // the page behind is complete before it is shown
  el.onpointerdown = e => { e.preventDefault(); el.classList.add('skip'); }; el.onanimationend = e => { if (e.target === el) el.remove(); };
  requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('play'); setTimeout(() => el.remove(), 4000); }));
}

// ---- called by the phone
function bars(t, b, keys, l, r) { const s = document.documentElement.style; s.setProperty('--le', l + 'px'); s.setProperty('--ri', r + 'px'); s.setProperty('--top', t + 'px'); s.setProperty('--bot', (keys ? 0 : b) + 'px'); document.body.classList.toggle('keys', keys); if (keys) setTimeout(() => document.activeElement?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }), 60); }
/** Left the app: come back to the top of Home, so dramas are never the first thing on the screen. */
function toTop() { const was = peek.open; peek.shut(); if (was && tab === 'Home' && !stack.length) render(); if (tab === 'Home' && !stack.length) scrollTo(0, 0); else if (tab === 'Home') rootY = 0; }
if (typeof Phone === 'undefined') globalThis.Phone = { get: k => localStorage[k] ?? null, keep: (k, v) => { localStorage[k] = v; return true; }, auto() { }, save() { }, open() { }, turn() { }, follow() { }, posterData: () => null };
{ const t = Phone.get('db'), d = t && readBackup(t); if (t && !d) Phone.keep('db-broken', t); DB = d || fresh(); if (!d) store(); tab = NAV().includes(DB.set.open) ? DB.set.open : 'Home'; look(); if (!DB.set.intro || sessionStorage.getItem('intro') || matchMedia('(prefers-reduced-motion:reduce)').matches) $('#intro').remove();
  Promise.all(['800 20px G', '500 15px F'].map(f => document.fonts.load(f))).catch(() => { }).then(() => { drawNav(); render(1); opening(); autoBackup(); }); }
