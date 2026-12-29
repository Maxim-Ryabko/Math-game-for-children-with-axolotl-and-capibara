/* Список фраз для записи: node tools/voice-list.js → JSON { набор: [фразы] }. Нужен скрипту make-voice.py */
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..', 'js');
const c = { console, Math }; vm.createContext(c);
let seed = 7; c.rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };   // одинаковый список при каждом запуске
vm.runInContext('Math.random = rnd;\n' + ['art.js', 'math.js', 'stories.js', 'voice.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + '\nbuildStops(); this.X = { AGES, STORIES, Say };', c);
const { AGES, STORIES, Say } = c.X, use = {}, put = (list, age) => list.forEach(p => (use[p] = use[p] || new Set()).add(age));
const WORDY = { 'Скорость и путь': 12, 'Проценты': 12, 'Скидки и проценты': 12, 'Вероятность': 12 };   // темы с длинным текстом: берём столько заданий
for (const a of Object.keys(AGES).map(Number)) {
  for (const t of AGES[a].topics) {
    if (t.mode === 'party') continue;
    const gens = t.gens || [t.gen], cap = a < 7 ? Infinity : t.gens ? (a === 7 ? 5 : 3) : WORDY[t.name] || Infinity;
    for (const g of gens) {
      const seen = new Set();
      for (let i = 0; i < (cap === Infinity ? 5000 : 400) && seen.size < cap; i++) {
        const q = { ...g(cap === Infinity ? Math.random() : i % 5 / 4), topic: t.name }, ask = Say.ask(q), key = ask.join(' ');
        if (cap !== Infinity && seen.has(key)) continue;
        seen.add(key); put(ask, a); put(Say.why(q, a), a);
        const h = Say.hint(q); if (a < 8 || (!/\d/.test(String(q.hint).replace(/<[^>]+>/g, '')) && h.every(p => !/\d|икс|будет|квадрат|[a-z₁ₙ]/i.test(p) && p.length < 120))) put(h, a);
      }
    }
  }
}
const packs = { all: [...Say.PRAISE, Say.TRY, ...Say.split(Say.EMPTY), Say.SHUT, Say.LOOK, ...Say.END, ...Say.STARS, ...Array.from({ length: 21 }, (_, i) => Say.num(i))] };
for (const a of [4, 5, 6, 7]) packs.all.push(...Say.home(a));
for (const a in AGES) packs[a] = [];
for (const p in use) if (!packs.all.includes(p)) { if (use[p].size > 2) packs.all.push(p); else use[p].forEach(a => packs[a].push(p)); }
packs.all = [...new Set(packs.all)];
if (require.main === module) process.stdout.write(JSON.stringify(packs));
