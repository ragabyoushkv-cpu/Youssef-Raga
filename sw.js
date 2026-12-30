/* المعلّم — service worker: يخلي التطبيق يفتح أوفلاين، وأي نسخة جديدة توصل في الفتحة اللي بعدها */
const BUILD = '7525a25f8a';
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


/* ==== فيديوهات الدروس أوفلاين ====
   روابط الفيديو على GitHub Releases ومش باعتة CORS، فالصفحة نفسها مش قادرة تقرا البايتات.
   الحل: الـservice worker بينزّل الملف بنفسه بطلب no-cors ويخزّنه في Cache Storage
   (الرد يبقى opaque، وده مسموح يتخزن). بعد كده أي طلب للفيديو يترد من الكاش، فيشتغل بلا نت. */
const VIDCACHE = 'almoallem-vid-v1';
const VID_MAX = 500 * 1024 * 1024;   /* سقف ٥٠٠ ميجا، والأقدم بيتمسح الأول */
const VID_BUSY = new Set();

function isVid(url) { return /\.mp4$/i.test(url.pathname); }

async function vidTrim() {
  try {
    const est = await navigator.storage.estimate();
    let used = est.usage || 0;
    if (used <= VID_MAX) return 0;
    const c = await caches.open(VIDCACHE);
    const keys = await c.keys();          /* مرتبة بترتيب الإضافة: الأقدم الأول */
    let n = 0;
    for (const k of keys) {
      if (used <= VID_MAX * 0.9) break;
      await c.delete(k); n++;
      const e2 = await navigator.storage.estimate();
      used = e2.usage || 0;
    }
    return n;
  } catch (err) { return 0; }
}

async function vidStore(u) {
  if (VID_BUSY.has(u)) return false;
  VID_BUSY.add(u);
  try {
    const c = await caches.open(VIDCACHE);
    if (await c.match(u, { ignoreVary: true })) return true;
    const res = await fetch(u, { mode: 'no-cors', credentials: 'omit' });
    if (!res) return false;
    try { await c.put(u, res.clone()); } catch (err) { return false; }
    await vidTrim();
    const cs = await self.clients.matchAll({ includeUncontrolled: true });
    cs.forEach(function (cl) { try { cl.postMessage({ type: 'vid-saved', url: u }); } catch (e) {} });
    return true;
  } catch (err) {
    return false;
  } finally {
    VID_BUSY.delete(u);
  }
}

self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'vid-save' && typeof d.url === 'string' && /^https?:/.test(d.url)) {
    e.waitUntil(vidStore(d.url));
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  /* الفيديو: الكاش الأول، وبعدها الشبكة مع تخزين النسخة الكاملة في الخلفية */
  if (isVid(url)) {
    e.respondWith((async () => {
      const c = await caches.open(VIDCACHE);
      const hit = await c.match(req.url, { ignoreVary: true });
      if (hit) return hit;
      e.waitUntil(vidStore(req.url));
      try {
        return await fetch(req);
      } catch (err) {
        return new Response('', { status: 504, statusText: 'offline' });
      }
    })());
    return;
  }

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
