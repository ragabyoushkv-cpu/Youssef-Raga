/* المعلّم — service worker: يخلي التطبيق يفتح أوفلاين، وأي نسخة جديدة توصل على طول */
const BUILD = 'd7ecba6b27';
const CACHE = 'almoallem-' + BUILD;
const SHELL = ['./', './index.html', './manifest.webmanifest'];
const ICONS = ['./icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const a of SHELL.concat(ICONS)) {
      try { await c.add(new Request(a, { cache: 'reload' })); } catch (err) { /* الملف مش موجود؟ كمّل */ }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  const isDoc = req.mode === 'navigate' || /(^|\/)index\.html$/.test(url.pathname) || url.pathname.endsWith('/');
  const isManifest = url.pathname.endsWith('manifest.webmanifest');

  // كل حاجة بتتغير (الصفحة والمانيفست): من الشبكة الأول، والكاش احتياطي بس لو مفيش نت.
  if (isDoc || isManifest) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res && res.ok) {
          const c = await caches.open(CACHE);
          if (isDoc) c.put('./index.html', res.clone());
          else c.put(req, res.clone());
        }
        return res;
      } catch (err) {
        const c = await caches.open(CACHE);
        if (isDoc) return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
        return (await c.match(req)) || Response.error();
      }
    })());
    return;
  }

  // الأيقونات والملفات الثابتة: من الكاش الأول (أسرع)، وبعدها الشبكة.
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch (err) {
      return Response.error();
    }
  })());
});
