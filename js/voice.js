/* Голос. Фразы записаны заранее (папка voice, голос Светланы, см. tools/make-voice.py) и лежат наборами по возрастам.
   Say превращает задание в список фраз для чтения, Voice их проигрывает. Нет записи — читает голос устройства. */
const Say = (() => {
  const M = 'ноль один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать двадцать'.split(' ');
  const G = 'нуля одного двух трёх четырёх пяти шести семи восьми девяти десяти одиннадцати двенадцати тринадцати четырнадцати пятнадцати шестнадцати семнадцати восемнадцати девятнадцати двадцати'.split(' ');
  const DAT = n => n < 5 ? ['', 'одному', 'двум', 'трём', 'четырём'][n] : n < 21 ? G[n] : String(n);
  const TENS = { 30: 'тридцати', 40: 'сорока', 50: 'пятидесяти', 60: 'шестидесяти', 70: 'семидесяти', 80: 'восьмидесяти', 90: 'девяноста', 20: 'двадцати' };
  const gen = n => n <= 20 ? G[n] : n < 100 ? TENS[n - n % 10] + (n % 10 ? ' ' + G[n % 10] : '') : String(n);
  const UNIT = { км: ['километр', 'километра', 'километров'], м: ['метр', 'метра', 'метров'], см: ['сантиметр', 'сантиметра', 'сантиметров'], дм: ['дециметр', 'дециметра', 'дециметров'], кг: ['килограмм', 'килограмма', 'килограммов'], г: ['грамм', 'грамма', 'граммов'], ч: ['час', 'часа', 'часов'], мин: ['минута', 'минуты', 'минут'] };
  const PART = { '1/2': 'половину', '1/3': 'треть', '1/4': 'четверть', '1/5': 'одну пятую', '1/6': 'одну шестую', '2/3': 'две трети', '3/4': 'три четверти', '2/5': 'две пятых', '3/5': 'три пятых', '4/5': 'четыре пятых', '5/6': 'пять шестых' };
  const OPS = { '+': 'плюс', '−': 'минус', '·': 'умножить на', ':': 'разделить на' };
  const name = s => s.replace(/Капи(?![а-яё\u0301])/g, 'Ка\u0301пи');

  /* Разметка и знаки → слова */
  function text(h) {
    return name(String(h || '').replace(/<svg.*?<\/svg>/g, ' ').replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g, ' $1/$2 ').replace(/<sup>2<\/sup>|²/g, ' в квадрате ').replace(/<sup>3<\/sup>|³/g, ' в кубе ').replace(/<sup>(.*?)<\/sup>/g, ' в степени $1 ').replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, ' меньше ').replace(/&gt;/g, ' больше ').replace(/(\d+) км\/ч/g, (_, n) => `${n} ${pl(+n, ['километр', 'километра', 'километров'])} в час`).replace(/в км\/ч/g, 'в километрах в час').replace(/(\d+) (км|м|см|дм|кг|г|ч|мин)(?![а-яё²³/])/g, (_, n, u) => `${n} ${pl(+n, UNIT[u])}`).replace(/1 класс/, 'первый класс').replace(/углом (\d+)°/g, (_, n) => `углом ${gen(+n)} градусов`).replace(/(розовых|золотых) ([12])(?!\d)/g, (_, w, n) => `${w} ${n === '1' ? 'одна' : 'две'}`)
      .replace(/ \+ /g, ' плюс ').replace(/ − /g, ' минус ').replace(/−(?=\d)/g, 'минус ').replace(/ · /g, ' умножить на ').replace(/ : /g, ' разделить на ').replace(/ = /g, ' будет ').replace(/(^|[^а-яёa-z])x(?![а-яёa-z])/gi, '$1икс')
      .replace(/(^|[^а-яё])(от|до|после|без|из|около) (\d+)(?!\d|[:,/]\d)/gi, (_, a, p, n) => `${a}${p} ${gen(+n)}`)
      .replace(/(^|[^\d:,/])(\d{1,2})(?!\d|[:,/]\d|%)( ?)([а-яё]{3,})?/gi, (m, a, n, sp, w) => +n > 20 ? m : a + (w && n > 1 && n < 5 && /(ей|ов|ев|ок|ек)$/.test(w) ? G[n] : w && n > 0 && /([аяыи]м)$/.test(w) ? DAT(+n) : w && +n === 2 && /[ыи]е$/.test(w) ? 'две' : w && +n === 1 && /[ая]$/.test(w) ? 'одна' : w && +n === 1 && /[ую]$/.test(w) ? 'одну' : w && +n === 2 && /[иы]$/.test(w) && !/ли$/.test(w) ? 'две' : M[n]) + sp + (w || ''))).replace(/[^.!?]+/g, s => /ещё одна(?![а-яё])/.test(s) ? s.replace(/было один(?![а-яё])/i, 'Была одна').replace(/было два(?![а-яё])/i, 'Было две').replace(/стало два(?![а-яё])/, 'стало две') : /минут|шляп/.test(s) ? s.replace(/ещё два$/, 'ещё две').replace(/ещё один$/, 'ещё одну') : s);
  }
  /* Текст → предложения */
  const split = h => (text(h).replace(/\s+/g, ' ').match(/[^.!?…]+(?:[.!?…]+(?!\d)|$)/g) || []).map(s => s.trim()).filter(s => /[а-яё]/i.test(s)).map(s => s[0].toUpperCase() + s.slice(1)).map(s => /[.!?…]$/.test(s) ? s : s + '.');

  const SIGN = 'Какой знак нужно поставить?', GOT = 'Посчитай, сколько получится.', X = 'Чему равен икс?';
  const ASK = {   // формулы на экране вслух не диктуем, учитель тоже говорит «реши уравнение»
    'Соседи чисел': q => [/после/.test(q.q) ? `Какое число идёт после числа ${M[q.from]}?` : `Какое число идёт перед числом ${M[q.from]}?`],
    'Числовые ряды': ['Какое число пропущено?'], 'Знаки &lt; &gt; =': [SIGN], 'Знаки < > =': [SIGN], 'Сравнение до 100': [SIGN], 'Сравни дроби': ['Сравни дроби.', SIGN], 'Неизвестное число': [X],
    'Доли': q => part(q), 'Часть числа': q => part(q), 'Порядок действий': [GOT], 'Длинные примеры': [GOT], 'Счёт до 100': [GOT], 'Счёт до 1000': [GOT], 'Большое умножение': [GOT], 'Деление с остатком': ['Раздели с остатком.'], 'Единицы измерения': ['Переведи в другие единицы.'],
    'Десятичные дроби': [GOT], 'Дроби': [GOT], 'Разные знаменатели': [GOT], 'Квадраты и кубы': q => [q.q.includes('<sup>2') ? 'Чему равен квадрат числа?' : 'Чему равен куб числа?'], 'Уравнения': ['Реши уравнение и прыгни на его корень.'], 'Линейные уравнения': ['Реши уравнение и прыгни на его корень.'],
    'Ниже нуля': ['Посчитай и прыгни на ответ.'], 'Минус на минус': [GOT], 'Умножение': [GOT], 'Таблица умножения': [GOT], 'Деление': ['Посчитай и прыгни на ответ.'], 'НОД и НОК': q => [q.q.startsWith('НОД') ? 'Найди наибольший общий делитель.' : 'Найди наименьшее общее кратное.'], 'Пропорции': ['Реши пропорцию.', X], 'Свойства степеней': ['Упрости выражение.'], 'Формулы умножения': ['Примени формулу сокращённого умножения.'],
    'Системы уравнений': ['Реши систему уравнений.'], 'Квадратные корни': q => [q.q.startsWith('Упрости') ? 'Упрости корень.' : 'Чему равен корень?'], 'Квадратные уравнения': ['Найди корни уравнения.'], 'Дискриминант': q => [q.q.startsWith('Сколько') ? 'Сколько корней у этого уравнения?' : 'Найди дискриминант.'],
    'Неравенства': ['Реши неравенство.'], 'Квадратные неравенства': ['Реши неравенство.'], 'Парабола': q => [q.q.startsWith('Где') ? 'Где вершина этой параболы?' : 'Какая парабола на графике?'], 'Синус и косинус': q => [q.pic ? { s: 'Найди синус угла А.', c: 'Найди косинус угла А.', t: 'Найди тангенс угла А.' }[q.q.split(' ')[1][0]] : 'Чему равно это значение?'],
    'Арифм. прогрессия': prog, 'Геом. прогрессия': prog
  };
  function part(q) { const m = q.q.match(/<i>(\d+)<\/i><i>(\d+)<\/i><\/span> от (\d+)/); return [name(`Дай Капи ${PART[m[1] + '/' + m[2]]} от ${gen(+m[3])} ${m[3] % 10 === 1 && m[3] % 100 !== 11 ? 'мандарина' : 'мандаринов'}.`)]; }
  function prog(q) { const m = q.q.match(/(номер|первых) (\d+)/); return [`Это ${q.q.startsWith('А') ? 'арифметическая' : 'геометрическая'} прогрессия.`, m[1] === 'номер' ? `Найди член номер ${M[m[2]] || m[2]}.` : `Найди сумму первых ${gen(+m[2])} членов.`]; }
  const SUMS = ['Складываем до 5', 'Плюс на кувшинках', 'Минус до 10', 'Сложение до 20', 'Вычитание до 20', 'Десятки'];
  const sum = q => q.q.match(/^(\d+) ([+−·:]) (\d+) = \?$/), w = n => +n <= 20 ? M[n] : String(n);
  const HINT = { 'Плюс на кувшинках': 'Прыгни вперёд столько раз, сколько прибавляем.', 'Вычитание до 20': 'Прыгай назад.' };

  return {
    text, split, num: n => M[n][0].toUpperCase() + M[n].slice(1) + '.',
    ask(q) { const m = SUMS.includes(q.topic) && sum(q); if (m) return [`Сколько будет ${w(m[1])} ${OPS[m[2]]} ${w(m[3])}?`]; const r = ASK[q.topic]; return typeof r === 'function' ? r(q) : r || split(q.say || q.q); },
    hint(q) { return split(HINT[q.topic] || q.hint); },
    why(q, age) {
      const m = SUMS.includes(q.topic) && sum(q);
      if (age > 7) return ['Давай разберём вместе.']; if (m && +q.a <= 20) return [`${w(m[1])} ${OPS[m[2]]} ${w(m[3])} будет ${w(q.a)}.`].map(s => s[0].toUpperCase() + s.slice(1));
      if (q.topic === 'Узоры') return ['Узор повторяется с самого начала.']; if (q.opts && q.opts.includes('&lt;')) return [{ '&lt;': 'Справа число больше.', '&gt;': 'Слева число больше.', '=': 'Числа одинаковые.' }[q.a]];
      return age < 5 || (age < 6 && q.topic !== 'Смешные задачи') ? split(q.why) : /^\d+$/.test(q.a) ? [`Правильный ответ: ${w(q.a)}.`] : ['Давай разберём вместе.'];
    },
    home: a => split(`${a} ${pl(a, ['год', 'года', 'лет'])}. ${AGES[a].about}.`),
    PRAISE: ['Верно!', 'Отлично!', 'Точно!', 'Здорово!', 'Ты молодец!', 'Вот это да!', 'Правильно!', 'Получилось!'], TRY: 'Попробуй ещё раз.', LOOK: 'Вот подсказка.', EMPTY: 'Корзина пустая. Нажимай на мандарины!', SHUT: 'Праздник откроется, когда пройдёшь все остановки.',
    END: ['Хорошее начало!', 'Отличная работа!', 'Просто блеск!', 'Праздник удался!'], STARS: ['Одна звезда!', 'Две звезды!', 'Три звезды!']
  };
})();

const Voice = (() => {
  const packs = {}, loading = {}, synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis; let ac, turn = 0, node = null;
  const find = p => { for (const k in packs) if (packs[k].idx[p]) return [packs[k], packs[k].idx[p]]; };
  function stop() { turn++; if (node) { try { node.stop(); } catch (e) { /* уже замолчал */ } node = null; } if (synth) synth.cancel(); }
  /* Набор фраз — обычный скрипт: так он грузится и с сайта, и просто из папки */
  function load(n) {
    if (packs[n] || typeof document === 'undefined') return Promise.resolve(!!packs[n]);
    return loading[n] = loading[n] || new Promise(ok => { const s = document.createElement('script'); s.src = `voice/${n}.js`; s.onload = () => ok(!!packs[n]); s.onerror = () => { delete loading[n]; s.remove(); ok(false); }; document.head.append(s); });
  }
  /* Первый заход: голос успевает загрузиться раньше, чем включится игра без интернета, и мимо её запаса. Как включится, просим те же файлы ещё раз: теперь они сохранятся */
  try { navigator.serviceWorker.addEventListener('controllerchange', () => { for (const n in loading) loading[n].then(ok => ok && fetch(`voice/${n}.js`).then(r => r.blob())).catch(() => 0); }); } catch (e) { /* открыто из папки */ }
  function add(n, idx, b64) { const s = atob(b64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); packs[n] = { idx, b }; }
  const best = () => synth.getVoices().filter(v => /^ru/i.test(v.lang)).sort((a, b) => rank(b) - rank(a))[0];
  const rank = v => /natural|neural|premium|премиум/i.test(v.name) ? 4 : /enhanced|улучш/i.test(v.name) ? 3 : /google/i.test(v.name) ? 2 : /siri/i.test(v.name) ? 1 : 0;
  function device(list) { if (!synth) return; try { const u = new SpeechSynthesisUtterance(list.join(' ').replace(/\u0301/g, '')), v = best(); if (v) u.voice = v; u.lang = 'ru-RU'; u.rate = .95; synth.speak(u); } catch (e) { /* голоса нет */ } }
  /* must: сказать обязательно, хоть голосом устройства. Иначе без записи промолчать: текст и так на экране */
  /* Звук разрешают только после нажатия, поэтому будим его прямо в обработчике. playback: на айфоне слышно и в беззвучном режиме */
  function wake() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { /* звука нет */ } }
  /* Записи немного разные по громкости: приводим звучащую часть к одному уровню, но без перегруза */
  function level(b) { const d = b.getChannelData(0); let e = 0, n = 0, top = .01; for (let i = 0; i < d.length; i++) { const x = Math.abs(d[i]); if (x > top) top = x; if (x > .012) { e += x * x; n++; } } return n ? Math.min(.15 / Math.sqrt(e / n), .97 / top, 3) : 1; }
  async function say(list, must = true) {
    stop(); const me = turn, got = list.map(find); if (!list.length) return;
    if (got.some(g => !g)) return must || !Object.keys(packs).length ? device(list) : undefined;
    try {
      wake(); if (ac.state !== 'running') { await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 500))]); if (ac.state !== 'running' || me !== turn) return; }
      const bufs = await Promise.all(got.map(([p, [s, l]]) => new Promise((ok, no) => ac.decodeAudioData(p.b.slice(s, s + l).buffer, ok, no))));
      for (const b of bufs) { if (me !== turn) return; const n = node = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; g.gain.value = level(b); n.connect(g).connect(ac.destination); await new Promise(r => { n.onended = r; n.start(); setTimeout(r, b.duration * 1000 + 400); }); await new Promise(r => setTimeout(r, 250)); }
    } catch (e) { if (me === turn) device(list); }
  }
  return { say, stop, load, wake, add, has: list => list.every(find), ready: n => !!packs[n], packs };
})();
