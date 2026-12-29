/* Экраны и ход игры: выбор возраста, карта, задания, итог, гардероб. Сохранение, звук и голос. */
'use strict';
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const view = $('#view'), KEY = 'aksik-kapi-v1', wait = ms => new Promise(r => setTimeout(r, ms));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const YEARS = ['год', 'года', 'лет'], PEARLS = ['жемчужина', 'жемчужины', 'жемчужин'];

  /* ---------- Сохранение ---------- */
  const S = { age: 0, pearls: 0, stars: {}, own: [], wear: { axo: {}, capy: {} }, sound: true, voice: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* играем без сохранения */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* играем без сохранения */ } };
  const starsOf = (age, t) => (S.stars[age] || {})[t.name] || 0;

  /* ---------- Звук: короткие ноты, без файлов ---------- */
  let ac;
  function note(f, at = 0, len = .16, type = 'sine', vol = .16, to) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
    } catch (e) { /* звука нет */ }
  }
  const sfx = {
    tap: () => note(520, 0, .07, 'triangle', .1), pop: () => note(420, 0, .12, 'sine', .2, 1100), hop: i => note(330 + i * 28, 0, .12, 'triangle', .14, 420 + i * 28),
    yes: () => [523, 659, 784].forEach((f, i) => note(f, i * .09, .22, 'triangle')), no: () => { note(300, 0, .2, 'triangle', .14, 210); note(230, .16, .26, 'triangle', .12, 170); },
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .12, .3, 'triangle')), buy: () => [880, 1175].forEach((f, i) => note(f, i * .08, .2))
  };

  /* ---------- Голос: малыши ещё не читают. Сами фразы и записи в voice.js ---------- */
  const voiceOn = () => S.voice ?? (S.age > 0 && S.age <= 7);
  const speak = (list, must) => { if (voiceOn()) Voice.say(list, must); };
  const voices = () => Promise.all([Voice.load('all'), Voice.load(S.age)]), voiced = () => Voice.ready('all') && Voice.ready(S.age);
  const hintSay = (q, or) => { const h = Say.hint(q); return Voice.has(h) || !Voice.ready('all') ? h : or; };   // старшим длинные подсказки не читаем, они на экране

  /* ---------- Общие куски ---------- */
  let screen = 'home', G = null;
  const hero = who => who === 'axo' ? axo(S.wear.axo) : capy(S.wear.capy, !!G && G.list[G.k].mode === 'bubbles');
  const purse = () => `<span class="purse" aria-label="${S.pearls} ${pl(S.pearls, PEARLS)}">${pearl}<b>${S.pearls}</b></span>`;
  const btn = (act, ic, label) => `<button class="rnd" data-act="${act}" aria-label="${label}" title="${label}">${icon(ic)}</button>`;
  const soundBtn = () => btn('sound', S.sound ? 'sound' : 'mute', S.sound ? 'Выключить звук' : 'Включить звук');
  const voiceBtn = () => btn('voice', voiceOn() ? 'voice' : 'novoice', voiceOn() ? 'Не читать вслух' : 'Читать задания вслух');
  const mood = (m, who = '.hero') => $$(who, view).forEach(h => { h.classList.remove('happy', 'oh'); if (m) h.classList.add(m); });
  function show(name, html, scene = name) {
    screen = name; document.body.className = 'on-' + name; const b = $('#bg');
    if (b.dataset.s !== scene) { b.innerHTML = SCENE[scene](); b.dataset.s = scene; }
    view.innerHTML = html;
  }

  /* ---------- Начало: возраст ---------- */
  const about = a => a ? `<b>${a} ${pl(a, YEARS)}.</b> ${AGES[a].about}` : 'Нажми на кувшинку со своим возрастом';
  function home() {
    G = null;
    show('home', `<main class="home" style="--grow:${grow(S.age)}">
<header class="bar"><span></span>${soundBtn()}</header>
<div class="title"><h1>Аксик и Капи</h1><p>Математика для тех, кому от 4 до 15</p></div>
<div class="duo">${hero('axo')}${hero('capy')}</div>
<section class="lake"><svg class="wave" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24C100 4 200 4 300 22S500 40 600 22S800 4 900 22S1100 38 1200 18V41H0Z" fill="#11939c"/></svg>
<h2 id="how">Сколько тебе лет?</h2>
<div class="ages" role="radiogroup" aria-labelledby="how">${Object.keys(AGES).map(a => `<button role="radio" aria-checked="${+a === S.age}" data-act="age" data-v="${a}" aria-label="${a} ${pl(+a, YEARS)}">${a}</button>`).join('')}</div>
<p class="about" aria-live="polite">${about(S.age)}</p>
<button class="go" data-act="map" ${S.age ? '' : 'disabled'}>Поплыли!</button></section></main>`);
  }
  const grow = a => a ? (.8 + (a - 4) / 11 * .28).toFixed(2) : .95;   // герои растут вместе с игроком
  function setAge(a) {
    S.age = a; save(); sfx.pop();
    $$('.ages button').forEach(b => b.setAttribute('aria-checked', +b.dataset.v === a));
    $('.about').innerHTML = about(a); $('.go').disabled = false; $('.home').style.setProperty('--grow', grow(a));
    mood('happy'); $$('.duo .hero').forEach(h => { h.classList.remove('hopnow'); void h.getBoundingClientRect(); h.classList.add('hopnow'); });
    if (voiceOn()) voices(); if (voiceOn() && a <= 7) Promise.race([Voice.load('all'), wait(2500)]).then(() => screen === 'home' && S.age === a && speak(Say.home(a))); else Voice.stop();
    clearTimeout(setAge.t); setAge.t = setTimeout(() => screen === 'home' && mood(''), 1400);
  }

  /* ---------- Карта ---------- */
  function river(p) {   // гладкая линия через все остановки
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; }
    return d;
  }
  function map() {
    G = null; const list = AGES[S.age].topics, n = list.length, last = n - 1;
    const open = list.slice(0, last).every(t => starsOf(S.age, t)), next = list.findIndex((t, i) => !starsOf(S.age, t) && (i < last || open)), at = next < 0 ? last : next;
    const wide = list.map((_, i) => [9 + i * 82 / last, i % 2 ? 67 : 31]), tall = list.map((_, i) => [i % 2 ? 73 : 27, 7 + i * 78 / last]);
    const line = (p, c) => `<svg class="river ${c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[0, 1].map(k => `<path class="r${k}" d="${river([[p[0][0] - (c === 'w' ? 14 : 0), p[0][1] - (c === 'w' ? 0 : 14)], ...p, [p[last][0] + (c === 'w' ? 14 : 0), p[last][1] + (c === 'w' ? 0 : 20)]])}"/>`).join('')}</svg>`;
    show('map', `<main class="map"><header class="bar">${btn('home', 'back', 'Выбрать возраст')}<h1>${S.age} ${pl(S.age, YEARS)}</h1>${purse()}${btn('shop', 'hat', 'Гардероб')}${soundBtn()}</header>
<div class="land">${line(wide, 'w')}${line(tall, 't')}${list.map((_, i) => `<span class="spot" style="--wx:${wide[i][0]}%;--wy:${100 - wide[i][1]}%;--tx:${100 - tall[i][0]}%;--ty:${tall[i][1]}%">${DECOR[i % DECOR.length]}</span>`).join('')}${list.map((t, i) => { const s = starsOf(S.age, t), shut = i === last && !open; return `<button class="stop ${i === at ? 'now' : ''} ${shut ? 'shut' : ''}" data-act="play" data-v="${i}" style="--wx:${wide[i][0]}%;--wy:${wide[i][1]}%;--tx:${tall[i][0]}%;--ty:${tall[i][1]}%" aria-label="${t.name}, ${shut ? 'откроется, когда пройдёшь все остановки' : `звёзд: ${s} из 3`}"><span class="isle">${shut ? icon('lock') : modeIcon(t.mode)}</span><b>${t.name}</b><span class="stars">${[1, 2, 3].map(k => starSvg(k <= s)).join('')}</span></button>`; }).join('')}
<div class="here ${at % 2 ? 'r' : 'l'}" style="--wx:${wide[at][0]}%;--wy:${wide[at][1]}%;--tx:${tall[at][0]}%;--ty:${tall[at][1]}%">${hero('axo')}</div>${at < last ? `<div class="here kapi ${last % 2 ? 'r' : 'l'}" style="--wx:${wide[last][0]}%;--wy:${wide[last][1]}%;--tx:${tall[last][0]}%;--ty:${tall[last][1]}%">${hero('capy')}</div>` : ''}</div><p class="note" role="status"></p></main>`);
  }

  /* ---------- Раунд ---------- */
  function play(i) {
    const list = AGES[S.age].topics, last = list.length - 1;
    if (i === last && !list.slice(0, last).every(t => starsOf(S.age, t))) { const m = 'Праздник откроется, когда пройдёшь все остановки'; $('.note').textContent = m; sfx.no(); speak([Say.SHUT]); return; }
    const go = () => { G = { i, list: makeRound(S.age, i, voiceOn() && voiced() ? q => Voice.has(Say.ask(q)) : null), k: 0, right: 0, log: [] }; ask(); }, me = play.me = {}, from = screen;
    if (!voiceOn() || voiced()) return go();
    if ($('.note')) $('.note').textContent = 'Плывём…';   // голос этого возраста ещё загружается: чуть подождём
    Promise.race([voices(), wait(4000)]).then(() => { if (play.me === me && screen === from) go(); });
  }
  const plain = h => h.replace(/<svg.*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&\w+;/g, '.');
  function ask() {
    const q = G.list[G.k], len = plain(q.q).length; Object.assign(G, { tries: 0, busy: false, val: '', put: 0 });
    show('play', `<main class="play ${q.mode} ${S.age < 7 ? 'little' : ''}">
<header class="bar">${btn('map', 'back', 'Выйти на карту')}<ol class="prog" aria-label="Задание ${G.k + 1} из ${G.list.length}">${G.list.map((_, k) => `<li class="${k < G.k ? (G.log[k] ? 'ok' : 'so') : k === G.k ? 'cur' : ''}"></li>`).join('')}</ol>${voiceBtn()}${soundBtn()}</header>
<section class="board ${q.pic ? 'haspic' : ''}"><div class="text"><p class="q ${len < 18 ? 'big' : len < 62 ? 'mid' : 'long'}">${q.q}</p>${q.tail ? `<p class="ask">${q.tail}</p>` : ''}${{ feed: S.age > 6 ? '<p class="ask">Положи ответ в корзину</p>' : '', chest: '<p class="ask">Набери код от сундука</p>' }[q.mode] || ''}</div>${q.pic ? `<div class="pic">${q.pic}</div>` : ''}</section>
<section class="stage">${{ bubbles, lily, feed, chest }[q.mode](q)}</section>
<footer class="cast">${q.mode === 'lily' ? '<span></span>' : hero('axo')}<div class="talk"><button data-act="hint">Подскажи, Капи</button></div>${hero('capy')}</footer></main>`, q.mode);
    speak(Say.ask(q));
  }
  const talk = (t, cls = '') => { const b = $('.talk'); if (b) b.innerHTML = `<p class="${cls}" role="status">${t}</p>`; };

  /* Пузыри */
  function bubbles(q) {
    const pics = q.opts.some(o => o.includes('<svg')), wide = !pics && q.opts.some(o => plain(o).length > 7);
    return `<div class="opts ${wide ? 'wide' : ''} ${pics ? 'pics' : ''}">${q.opts.map((o, i) => `<button class="bub" data-act="opt" data-v="${i}" style="--d:${-i * .8}s"><span>${o}</span></button>`).join('')}</div>`;
  }
  async function opt(el) {
    const q = G.list[G.k]; if (G.busy || el.disabled) return; G.busy = true;
    const a = $('.cast .axo'), r = a.getBoundingClientRect(), t = el.getBoundingClientRect(), go = `translate(${t.x + t.width / 2 - r.x - r.width / 2}px,${t.y + t.height * .75 - r.y - r.height / 2}px) scale(.8)`, ok = q.opts[+el.dataset.v] === q.a;
    note(300, 0, .3, 'sine', .07, 520);
    await move(a, [{ transform: 'none' }, { transform: go }], 420, 'ease-in-out', true);
    sfx.pop(); el.classList.add(ok ? 'yes' : 'no'); el.disabled = true;
    move(a, [{ transform: go }, { transform: 'none' }], 500, 'ease-in-out');
    ok ? win() : miss();
  }
  async function move(el, frames, ms, easing = 'ease', hold) {
    if (!el || !el.animate || calm.matches) return;
    const an = el.animate(frames, { duration: ms, easing, fill: hold ? 'forwards' : 'none' });
    await Promise.race([an.finished.catch(() => 0), wait(ms + 250)]); if (hold) setTimeout(() => an.cancel(), 30);   // спрятанная вкладка не должна вешать игру
  }

  /* Кувшинки */
  function lily(q) {
    const v = range(q.lo, q.hi), n = v.length; G.at = q.from ?? Math.max(q.lo, 0);
    return `<div class="pads ${n > 6 ? 'zig' : ''}" style="--n:${n}">${v.map((x, i) => `<button class="pad ${i % 2 ? 'low' : ''}" data-act="pad" data-v="${x}" style="--i:${i}">${N(x)}</button>`).join('')}<div class="hopper ${(G.at - q.lo) % 2 ? 'low' : ''}" style="--i:${G.at - q.lo}">${hero('axo')}</div></div>`;
  }
  async function hopTo(x) {
    const q = G.list[G.k], h = $('.hopper'), me = G; let i = 0;
    do {
      const st = Math.sign(x - G.at); G.at += st; const a = h.getBoundingClientRect(); h.style.setProperty('--i', G.at - q.lo); h.classList.toggle('low', (G.at - q.lo) % 2 === 1); const b = h.getBoundingClientRect(), dx = a.x - b.x, dy = a.y - b.y;
      sfx.hop(i++); await move(h, [{ translate: `${dx}px ${dy}px` }, { translate: `${dx / 2}px ${Math.min(dy, 0) - 34}px`, offset: .5 }, { translate: '0 0' }], 230, 'linear');
    } while (G === me && G.at !== x);
  }
  async function pad(el) {
    const q = G.list[G.k], x = +el.dataset.v, from = G.at, me = G; if (G.busy) return; G.busy = true;
    await hopTo(x); if (G !== me) return;
    if (N(x) === q.a) { el.classList.add('yes'); win(); }
    else { el.classList.add('no'); await wait(250); if (G !== me) return; const two = G.tries; miss(); if (!two) { G.busy = true; await hopTo(from); if (G === me) G.busy = false; } }
  }

  /* Корзина */
  const pileSvg = `<svg viewBox="0 -12 150 114" aria-hidden="true">${[[28, 76], [75, 76], [122, 76], [51, 46], [98, 46], [75, 20]].map(p => mand(p[0], p[1], 22)).join('')}</svg>`;
  function feed(q) {
    const five = S.age > 6 && +q.a > 5;
    return `<div class="feeder"><div class="give"><button class="pile" data-act="add" data-v="1" aria-label="Положить один мандарин">${pileSvg}<b>+1</b></button>${five ? '<button class="mini" data-act="add" data-v="5">+5</button>' : ''}<button class="mini" data-act="add" data-v="-1" aria-label="Убрать один мандарин">−1</button></div>
<div class="bask"><b class="cnt" aria-live="polite">${q.have || 0}</b><div class="in">${`<i>${thing('mandarin')}</i>`.repeat(q.have || 0)}</div>${basket}</div><button class="go" data-act="done">Готово</button></div>`;
  }
  function add(v) {
    const q = G.list[G.k], box = $('.in'), h = q.have || 0; if (G.busy) return;
    const to = Math.max(0, Math.min(25 - h, G.put + v)); if (to === G.put) return sfx.no();
    for (; G.put < to; G.put++) box.insertAdjacentHTML('beforeend', `<i class="new">${thing('mandarin')}</i>`);
    for (; G.put > to; G.put--) box.lastElementChild.remove();
    $('.cnt').textContent = h + G.put; note(v > 0 ? 440 + (h + G.put) * 22 : 330, 0, .1, 'triangle', .14); if (S.age <= 6 && h + G.put <= 20) speak([Say.num(h + G.put)]);
  }
  function done() {
    const q = G.list[G.k]; if (G.busy) return; if (!G.put) { talk(Say.EMPTY); speak(Say.split(Say.EMPTY)); return; }
    G.busy = true; if (N(G.put) !== q.a) return miss(q.have ? `В корзине стало ${q.have + G.put}. ` : `В корзине ${G.put}. `);
    const c = $('.cast .capy').getBoundingClientRect();
    $$('.in i').forEach((e, i) => { const r = e.getBoundingClientRect(); if (!calm.matches && e.animate) e.animate([{ transform: 'none' }, { transform: `translate(${c.x + c.width * .16 - r.x}px,${c.y + c.height * .5 - r.y}px) scale(.3)`, opacity: .2 }], { duration: 420, delay: i * 45, easing: 'ease-in', fill: 'forwards' }); });
    win();
  }

  /* Сундук */
  function chest() {
    const big = S.age > 10, k = big ? ['7', '8', '9', 'del', '4', '5', '6', '−', '1', '2', '3', ',', '0', 'ok'] : ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'del', '0', 'ok'];
    return `<div class="vault"><div class="lock">${chestSvg}<output class="disp" aria-live="polite">&nbsp;</output></div><div class="keys ${big ? 'k4' : ''}">${k.map(c => c === 'del' ? `<button data-act="key" data-v="del" aria-label="Стереть">${icon('del')}</button>` : c === 'ok' ? '<button class="ok" data-act="key" data-v="ok">Открыть</button>' : `<button data-act="key" data-v="${c}" ${c === '−' ? 'aria-label="Минус"' : ''}>${c}</button>`).join('')}</div></div>`;
  }
  function key(c) {
    const q = G.list[G.k], d = $('.disp'); if (G.busy) return;
    if (c === 'ok') { if (!/\d/.test(G.val)) return; G.busy = true; const v = N(parseFloat(G.val.replace('−', '-').replace(',', '.'))); if (v === q.a) { $('.vault').classList.add('open'); win(); } else { d.classList.add('bad'); setTimeout(() => { if (d.isConnected) { d.classList.remove('bad'); G.val = ''; d.innerHTML = '&nbsp;'; } }, 600); miss(); } return; }
    if (c === 'del') G.val = G.val.slice(0, -1); else if (c === '−') G.val = G.val[0] === '−' ? G.val.slice(1) : '−' + G.val; else if (c === ',') { if (G.val.includes(',')) return; G.val += /\d$/.test(G.val) ? ',' : '0,'; } else if (G.val.length < 8) G.val += c;
    d.textContent = G.val || '\u00a0'; sfx.tap();
  }

  /* Верно и неверно */
  const fill = q => q.q.includes(HOLE) ? q.q.replace(HOLE, `<b class="got">${q.a}</b>`) : /=\s*\?/.test(q.q) ? q.q.replace(/=\s*\?.*$/, `= <b class="got">${q.a}</b>`) : '';
  async function win() {
    const q = G.list[G.k], me = G, p = G.tries ? 'Получилось!' : pick(Say.PRAISE.slice(0, -1)); G.log[G.k] = !G.tries; if (!G.tries) G.right++;
    sfx.yes(); mood('happy'); talk(p, 'yes'); if (S.age <= 7) speak([p]); else Voice.stop(); const f = fill(q); if (f) $('.q').innerHTML = f;
    $('.prog .cur').className = G.tries ? 'so' : 'ok'; await wait(q.mode === 'feed' ? 1700 : 1350); if (G === me && screen === 'play') next();
  }
  function miss(pre = '') {
    const q = G.list[G.k]; G.tries++; sfx.no(); mood('oh');
    if (G.tries < 2) { talk(pre + q.hint); speak([Say.TRY, ...hintSay(q, [])]); G.busy = false; setTimeout(() => screen === 'play' && G && G.tries === 1 && mood(''), 1500); return; }
    const f = fill(q), me = G; G.log[G.k] = false; if (q.mode === 'lily') $$('.pad').forEach(b => N(+b.dataset.v) === q.a && b.classList.add('yes'));
    setTimeout(() => { if (G !== me || screen !== 'play') return; $('.play').insertAdjacentHTML('beforeend', `<div class="sheet" role="dialog" aria-modal="true" aria-label="Разбор задания"><div><h2>Разберём вместе</h2>${f ? `<p class="full">${f}</p>` : `<p class="full">Ответ: <b class="got">${q.a}</b></p>`}<p>${q.why}</p><button class="go" data-act="next">Понятно</button></div></div>`); $('.sheet .go').focus({ preventScroll: true }); const w = Say.why(q, S.age); speak(Voice.has(w) || !Voice.ready('all') ? w : ['Давай разберём вместе.']); }, 700);
  }
  function next() { if (++G.k < G.list.length) ask(); else end(); }

  /* ---------- Итог ---------- */
  function end() {
    const n = G.list.length, r = G.right / n, s = r >= .9 ? 3 : r >= .7 ? 2 : 1, t = AGES[S.age].topics[G.i], got = G.right + (s === 3 ? 5 : 0), i = G.i, last = AGES[S.age].topics.length - 1;
    S.stars[S.age] = { ...S.stars[S.age], [t.name]: Math.max(s, starsOf(S.age, t)) }; S.pearls += got; save();
    const open = AGES[S.age].topics.slice(0, last).every(t => starsOf(S.age, t)), nx = i + 1 < last || (i + 1 === last && open) ? i + 1 : -1;
    const head = Say.END[i === last ? 3 : s - 1]; G = null;
    show('end', `<main class="end"><div class="stars">${[1, 2, 3].map(k => starSvg(k <= s)).join('')}</div><h1>${head}</h1><p>${t.name}: с первого раза ${n - Math.round(n - r * n)} из ${n}</p><p class="gain">${pearl} +${got} ${pl(got, PEARLS)}</p>
<div class="duo">${hero('axo')}${hero('capy')}</div><div class="acts">${nx > 0 ? `<button class="go" data-act="play" data-v="${nx}">Дальше</button>` : '<button class="go" data-act="map">На карту</button>'}<button class="alt" data-act="play" data-v="${i}">Ещё раз</button>${nx > 0 ? '<button class="alt" data-act="map">На карту</button>' : ''}</div>${s > 1 && !calm.matches ? `<div class="rain" aria-hidden="true">${range(1, 18).map(k => `<i style="left:${k * 5.3}%;--d:${(k * 7 % 18) / 9}s">${thing(k % 3 ? 'mandarin' : 'shell')}</i>`).join('')}</div>` : ''}</main>`);
    mood('happy'); sfx.win(); speak([head, Say.STARS[s - 1]]);
  }

  /* ---------- Гардероб ---------- */
  function shop() {
    show('shop', `<main class="shop"><header class="bar">${btn('map', 'back', 'На карту')}<h1>Гардероб</h1>${purse()}</header><div class="duo">${hero('axo')}${hero('capy')}</div>
<section class="racks">${[['axo', 'Аксику'], ['capy', 'Капи']].map(([w, n]) => `<div><h2>${n}</h2><div class="rack">${ITEMS.filter(i => i.who === w).map(i => { const own = S.own.includes(i.id), on = S.wear[w][i.slot] === i.id; return `<button data-act="item" data-v="${i.id}" class="${on ? 'on' : ''} ${!own && S.pearls < i.price ? 'far' : ''}" aria-pressed="${on}"><svg viewBox="${i.vb}" aria-hidden="true">${i.svg}</svg><b>${i.name}</b><span>${own ? (on ? 'Снять' : 'Надеть') : `${pearl}${i.price}`}</span></button>`; }).join('')}</div></div>`).join('')}</section><p class="note" role="status"></p></main>`);
  }
  function item(id) {
    const i = ITEMS.find(x => x.id === id), w = S.wear[i.who]; let msg = '';
    if (!S.own.includes(id)) { if (S.pearls < i.price) { const d = i.price - S.pearls; sfx.no(); $('.note').textContent = `Не хватает: ${d} ${pl(d, PEARLS)}. Жемчуг дают за верные ответы.`; return; } S.pearls -= i.price; S.own.push(id); w[i.slot] = id; sfx.buy(); msg = `Новая вещь: ${i.name}`; }
    else { w[i.slot] = w[i.slot] === id ? '' : id; sfx.tap(); }
    save(); const y = $('.shop').scrollTop; shop(); $('.shop').scrollTop = y; $('.note').textContent = msg; if (w[i.slot] === id) { mood('happy', '.' + i.who); setTimeout(() => screen === 'shop' && mood(''), 1200); }
    const b = $(`[data-v="${id}"]`); if (b) b.focus({ preventScroll: true });
  }

  /* ---------- Управление ---------- */
  const ACT = {
    home: () => { Voice.stop(); home(); }, map: () => { Voice.stop(); sfx.tap(); map(); }, shop: () => { Voice.stop(); sfx.tap(); shop(); }, age: e => setAge(+e.dataset.v), play: e => { sfx.tap(); play(+e.dataset.v); }, item: e => item(e.dataset.v),
    opt, pad, add: e => add(+e.dataset.v), done, key: e => key(e.dataset.v), next, hint: () => { const q = G.list[G.k]; talk(q.hint); speak(hintSay(q, [Say.LOOK])); },
    sound: e => { S.sound = !S.sound; save(); e.outerHTML = soundBtn(); sfx.tap(); }, voice: e => { S.voice = !voiceOn(); save(); e.outerHTML = voiceBtn(); const q = G.list[G.k]; S.voice ? Promise.race([voices(), wait(4000)]).then(() => G && G.list[G.k] === q && speak(Say.ask(q))) : Voice.stop(); }
  };
  view.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (voiceOn() || (b && b.dataset.act === 'voice') || (b && +b.dataset.v <= 7)) Voice.wake(); if (b && !b.disabled) ACT[b.dataset.act](b); });
  addEventListener('keydown', e => {
    if (screen !== 'play' || !G || e.ctrlKey || e.metaKey || e.altKey || $('.sheet')) return; const q = G.list[G.k];
    if (q.mode === 'bubbles' && /^[1-4]$/.test(e.key)) { const b = $$('.bub')[e.key - 1]; if (b) opt(b); }
    if (q.mode === 'chest') { const c = { Backspace: 'del', Enter: 'ok', '-': '−', '.': ',', ',': ',' }[e.key] || (/^\d$/.test(e.key) ? e.key : ''); if (c) { e.preventDefault(); key(c); } }
  });

  document.addEventListener('visibilitychange', () => document.hidden && Voice.stop());

  /* ---------- Запуск. После обновления страницы раунд продолжается с того же задания ---------- */
  buildStops(); if (voiceOn()) voices(); else if (S.voice !== false) Voice.load('all');
  const hot = window.claude && window.claude.hot;
  const start = d => { if (d && d.G && d.S) { Object.assign(S, d.S); G = d.G; ask(); } else home(); };
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, G: screen === 'play' ? G : null }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
