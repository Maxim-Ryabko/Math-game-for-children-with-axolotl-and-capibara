/* Игра без интернета. Сначала всегда сеть, сохранённая копия только когда сети нет.
   Список файлов вести не нужно: он берётся из index.html, новые скрипты попадут сюда сами. */
const PREFIX = 'aksik-kapi-', CACHE = PREFIX + 'v1';   // на том же домене лежат другие игры, их кэш не трогаем
const ROOT = new URL('./', self.location).href, PAGE = ROOT + 'index.html';
const ICONS = ['icon-192.png', 'icon-512.png'].map(n => ROOT + 'icons/' + n);   // названы только в manifest.json

/* Адрес без «?…»; папка и её index.html считаются одной страницей */
function keyOf(url) { const u = new URL(url); u.search = u.hash = ''; return u.href === ROOT ? PAGE : u.href; }

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), html = await (await fetch(PAGE, { cache: 'reload' })).text();
  const files = [...html.matchAll(/\s(?:src|href)="([^":]+)"/g)].map(m => new URL(m[1], ROOT).href).filter(u => u.startsWith(ROOT));
  await c.addAll([...new Set([PAGE, ...files, ...ICONS])].map(u => new Request(u, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(PREFIX) && n !== CACHE) await caches.delete(n);
  await self.clients.claim();
})()));

async function answer(e) {
  const req = e.request, key = keyOf(req.url);
  try {
    // no-cache: браузер обязан спросить сервер, не изменился ли файл
    const res = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: req.mode === 'navigate' ? 'manual' : 'follow' });
    if (res.status === 200 && res.type === 'basic' && !res.redirected) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => 0));   // нет места: играем без копии
    }
    return res;
  } catch (err) {
    return await (await caches.open(CACHE)).match(key) || Response.error();
  }
}
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && e.request.url.startsWith(ROOT)) e.respondWith(answer(e)); });
