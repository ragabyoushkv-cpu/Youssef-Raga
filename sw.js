/* المعلّم — service worker: يخلي التطبيق يفتح أوفلاين، وأي نسخة جديدة توصل في الفتحة اللي بعدها */
const BUILD = 'd876061506';
const CACHE = 'almoallem-' + BUILD;
const SHELL = ['./', './index.html', './game.html', './manifest.webmanifest'];
const ICONS = ['./icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon.svg', './favicon-32.png', './favicon-48.png', './apple-touch-icon.png'];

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

  const isDoc = req.mode === 'navigate' || /(^|\/)(index|game)\.html$/.test(url.pathname) || url.pathname.endsWith('/');
  const isManifest = url.pathname.endsWith('manifest.webmanifest');

  // الصفحة والمانيفست: stale-while-revalidate — المحفوظ يخدم فورًا، والتحديث ينزل في الخلفية
  // ويظهر في الفتحة اللي بعدها. (بدل network-first اللي كان بينزّل الملف كله كل فتحة.)
  if (isDoc || isManifest) {
    // مفتاح كل صفحة من مسارها هي (index.html أو game.html أو './')، عشان صفحة ما تكتبش فوق التانية
    let key = req;
    if (isDoc) {
      const last = url.pathname.split('/').pop();
      key = last && /\.html$/.test(last) ? './' + last : './index.html';
    }
    const bg = (async () => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res && res.ok) { const c = await caches.open(CACHE); await c.put(key, res.clone()); }
      } catch (err) { /* مفيش نت؟ المحفوظ كفاية */ }
    })();
    e.waitUntil(bg);
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(key);
      if (hit) return hit;
      await bg;
      return (await c.match(key)) || (await c.match('./')) || Response.error();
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
