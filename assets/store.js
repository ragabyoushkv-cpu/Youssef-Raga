/* GA4: loaded here so every store page reports. store.html carries the inline snippet, so skip when gtag already exists. */
if(!window.gtag){window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-M7H7TGEB1Q');var _gs=document.createElement('script');_gs.async=1;_gs.src='https://www.googletagmanager.com/gtag/js?id=G-M7H7TGEB1Q';document.head.appendChild(_gs);}

/* ==========================================================================
   store.js — سلوك الموقع في المتصفح
   الصفحات كلها بتشتغل من غير جافاسكريبت. الملف ده بيزوّد: البحث والتصفية،
   العدادات (تحميلات/مشاهدات/تقييم)، والتعليقات اللي بتتحمّل عند الطلب.
   ========================================================================== */

import { esc, starsHtml, fmtNum, fmtDate, counterUrl, gridHtml, appDetailHtml, published } from './render.js';

const body = document.body;
const PAGE = body.dataset.page || '';
const VERSION = body.dataset.version || '';
const SLUG = body.dataset.slug || '';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------------- بيانات الموقع ---------------- */
let SITE = null;
async function loadSite() {
  if (SITE) return SITE;
  const r = await fetch('data/apps.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('data');
  SITE = await r.json();
  return SITE;
}

/* ---------------- تنبيهات وشيت التحميل ---------------- */
function toast(text, ms = 3200) {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, ms);
}

function downloadSheet(appName) {
  let sheet = document.getElementById('dl-sheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'dl-sheet';
    sheet.className = 'sheet';
    sheet.innerHTML = `<div class="sheet-box" role="dialog" aria-modal="true" aria-labelledby="dl-title">
      <button class="sheet-close" type="button" aria-label="إغلاق" data-sheet-close>×</button>
      <h3 id="dl-title">بدأ التحميل</h3>
      <p class="sub" data-sheet-app></p>
      <ol>
        <li>بعد ما الملف ينزل، افتحه من <b>الإشعارات</b> أو من مجلد <b>التنزيلات</b>.</li>
        <li>لو أندرويد سألك، اسمح للي بتفتح منه (كروم/تليجرام/الملفات) إنه <b>يثبت تطبيقات</b>.</li>
        <li>لو سامسونج منعت التثبيت: <b>الإعدادات ← الأمان والخصوصية ← Auto Blocker</b> ← اقفله.</li>
        <li>لو بلاي بروتكت حذّرك إنه مش من بلاي ستور، دوس <b>«تثبيت على أي حال»</b>.</li>
      </ol>
      <div class="actions">
        <button class="btn primary" type="button" data-sheet-close>تمام</button>
        <a class="btn secondary" href="support.html">عندي مشكلة</a>
      </div>
    </div>`;
    document.body.appendChild(sheet);
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet || e.target.closest('[data-sheet-close]')) sheet.classList.remove('open');
    });
  }
  const nameEl = sheet.querySelector('[data-sheet-app]');
  if (nameEl) nameEl.textContent = appName ? `التطبيق: ${appName}` : '';
  sheet.classList.add('open');
}

/* ---------------- شاشة الدخلة ---------------- */
(function boot() {
  const b = $('#boot');
  if (!b) return;
  const seen = (() => { try { return sessionStorage.getItem('yr-boot'); } catch { return '1'; } })();
  if (seen) { b.remove(); return; }
  const bar = $('#bootBar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => { if (bar) bar.style.width = '100%'; });
  const close = () => {
    if (b.classList.contains('done')) return;
    b.classList.add('done');
    try { sessionStorage.setItem('yr-boot', '1'); } catch {}
    setTimeout(() => b.remove(), 450);
  };
  setTimeout(close, reduce ? 350 : 1000);
  b.addEventListener('click', close);
  b.addEventListener('touchstart', close, { passive: true });
})();

/* ---------------- التنقل ---------------- */
(function nav() {
  const path = location.pathname.split('/').pop() || 'store.html';
  $$('.nav-links a[data-nav]').forEach(a => {
    const t = a.getAttribute('href');
    if (t === path) a.setAttribute('aria-current', 'page');
  });
  // نقطة «في تحديث جديد» جنب التحديثات
  try {
    const seen = localStorage.getItem('yr-updates-seen') || '';
    if (VERSION && seen !== VERSION) {
      const a = $('.nav-links a[href="updates.html"]');
      if (a) a.classList.add('has-new');
    }
    if (PAGE === 'updates') localStorage.setItem('yr-updates-seen', VERSION);
  } catch {}
})();

/* ---------------- عدادات ---------------- */
const CFG = { base: 'https://abacus.jasoncameron.dev', namespace: 'yrstore-v1' };
let COUNTERS = { base: CFG.base, namespace: CFG.namespace };

async function counterGet(slug, kind) {
  try {
    const r = await fetch(counterUrl(COUNTERS, slug, kind), { cache: 'no-store' });
    if (!r.ok) return 0;
    const j = await r.json();
    return Number(j && j.value) || 0;
  } catch { return 0; }
}
function counterHit(slug, kind) {
  try {
    const u = counterUrl(COUNTERS, slug, kind, true);
    if (navigator.sendBeacon) { navigator.sendBeacon(u); return; }
    fetch(u, { method: 'GET', keepalive: true, mode: 'cors' }).catch(() => {});
  } catch {}
}

function cacheGet(key, ttl) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (Date.now() - o.t > ttl) return null;
    return o.v;
  } catch { return null; }
}
function cacheSet(key, v) {
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch {}
}

async function loadCounts(slugs, withRatings = true) {
  const cached = cacheGet('yr:counts:v2', 5 * 60 * 1000);
  if (cached) return cached;
  const jobs = [];
  const out = {};
  slugs.forEach(s => {
    out[s] = { downloads: 0, views: 0, r: [0, 0, 0, 0, 0] };
    jobs.push(counterGet(s, 'downloads').then(v => { out[s].downloads = v; }));
    jobs.push(counterGet(s, 'views').then(v => { out[s].views = v; }));
    if (withRatings) for (let i = 1; i <= 5; i++) jobs.push(counterGet(s, 'r' + i).then(v => { out[s].r[i - 1] = v; }));
  });
  await Promise.allSettled(jobs);
  cacheSet('yr:counts:v2', out);
  return out;
}

const ratingOf = (c) => {
  const r = (c && c.r) || [];
  const count = r.reduce((a, b) => a + b, 0);
  const sum = r.reduce((a, b, i) => a + b * (i + 1), 0);
  return { sum, count, avg: count ? sum / count : 0 };
};

function paintCounts(counts) {
  $$('[data-rating]').forEach(el => {
    const c = counts[el.dataset.rating];
    if (!c) return;
    const { sum, count } = ratingOf(c);
    if (!count) return;
    el.innerHTML = starsHtml(sum, count) + `<span class="rc">${fmtNum(count)}</span>`;
  });
  $$('[data-dl-line]').forEach(el => {
    const c = counts[el.dataset.dlLine];
    if (!c || !c.downloads) return;
    el.textContent = `${fmtNum(c.downloads)} تحميل`;
  });
  $$('[data-rating-big],[data-rating-big2]').forEach(el => {
    const key = el.dataset.ratingBig || el.dataset.ratingBig2;
    const c = counts[key];
    if (!c) return;
    const { sum, count } = ratingOf(c);
    if (!count) return;
    el.innerHTML = starsHtml(sum, count, el.dataset.ratingBig2 ? 'stars-lg' : '');
  });
  $$('[data-avg]').forEach(el => {
    const c = counts[el.dataset.avg];
    if (!c) return;
    const { avg, count } = ratingOf(c);
    if (!count) return;
    el.textContent = avg.toFixed(1);
    const rc = $(`[data-rcount="${el.dataset.avg}"]`);
    if (rc) rc.textContent = fmtNum(count) + ' تقييم';
  });
  // إحصائيات الهيرو
  const totalDl = Object.values(counts).reduce((a, c) => a + (c.downloads || 0), 0);
  $$('[data-total-downloads]').forEach(el => { el.textContent = totalDl ? fmtNum(totalDl) : '—'; });
  // ترتيب «الأكثر تحميلًا» على الأرقام الحقيقية
  const top = document.getElementById('top-grid');
  if (top) {
    const cards = Array.from(top.querySelectorAll('.card'));
    cards.sort((a, b) => {
      const da = (counts[a.dataset.slug] || {}).downloads || 0;
      const db = (counts[b.dataset.slug] || {}).downloads || 0;
      if (db !== da) return db - da;
      return (b.dataset.date || '').localeCompare(a.dataset.date || '');
    });
    cards.forEach(c => top.appendChild(c));
  }
}

function idle(fn) {
  if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 2500 });
  else setTimeout(fn, 600);
}

/* ---------------- تسجيل التحميلات والمشاهدات ---------------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-dlhit]');
  if (!a) return;
  counterHit(a.dataset.dlhit, 'downloads');
  const card = a.closest('.card, [data-app-slot]');
  const name = card ? (card.querySelector('h3, h1') || {}).textContent : '';
  toast('بيتحمّل… استنى شوية');
  try {
    if (!sessionStorage.getItem('yr-dlsheet')) {
      sessionStorage.setItem('yr-dlsheet', '1');
      setTimeout(() => downloadSheet(name), 600);
    }
  } catch {}
});

(function countPageView() {
  const key = (location.pathname.split('/').pop() || 'store.html').replace(/\.html$/, '') || 'store';
  try {
    const k = 'yr:pv:' + key;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, '1');
  } catch {}
  idle(() => counterHit(key, 'views'));
})();

(function countView() {
  if (PAGE !== 'app' || !SLUG) return;
  try {
    const k = 'yr:seen:' + SLUG;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, '1');
  } catch {}
  idle(() => counterHit(SLUG, 'views'));
})();

/* ---------------- البحث والتصفية (صفحة كل التطبيقات) ---------------- */
function initBrowse() {
  const grid = $('#grid');
  if (!grid) return;
  const cards = $$('.card', grid);
  const search = $('#search');
  const empty = $('#empty');
  const sortSel = $('#sort');
  const params = new URLSearchParams(location.search);

  const norm = (s) => String(s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').toLowerCase().trim();

  let type = params.get('type') || 'all';
  let cat = params.get('cat') || 'all';
  let q = params.get('q') || '';
  if (search && q) search.value = q;

  const apply = () => {
    const needle = norm(q);
    let shown = 0;
    cards.forEach(c => {
      const okType = type === 'all' || c.dataset.type === type;
      const okCat = cat === 'all' || c.dataset.cat === cat;
      const okQ = !needle || norm(c.dataset.search).includes(needle);
      const ok = okType && okCat && okQ;
      c.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.classList.toggle('show', shown === 0);
    const cnt = $('#count');
    if (cnt) cnt.textContent = shown ? `${shown} ${shown === 1 ? 'نتيجة' : 'نتائج'}` : '';
    $$('.filter[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
    $$('.filter[data-cat]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
  };

  if (search) {
    let t;
    search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { q = search.value; apply(); }, 120); });
    search.addEventListener('search', () => { q = search.value; apply(); });
  }
  $$('.filter[data-type]').forEach(b => b.addEventListener('click', () => { type = b.dataset.type; apply(); }));
  $$('.filter[data-cat]').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; apply(); }));
  if (sortSel) {
    sortSel.addEventListener('change', () => {
      const v = sortSel.value;
      const list = cards.slice();
      if (v === 'new') list.sort((a, b) => (b.dataset.date || '').localeCompare(a.dataset.date || ''));
      else if (v === 'size') list.sort((a, b) => Number(b.dataset.dl) - Number(a.dataset.dl));
      else if (v === 'az') list.sort((a, b) => String(a.dataset.name).localeCompare(String(b.dataset.name), 'ar'));
      list.forEach(c => grid.appendChild(c));
    });
  }
  apply();
}

/* ---------------- التقييم ---------------- */
function initRating() {
  const box = $('[data-ratebtns]');
  if (!box) return;
  const slug = box.dataset.ratebtns;
  const note = $(`[data-ratenote="${slug}"]`);
  let voted = 0;
  try { voted = Number(localStorage.getItem('yr:voted:' + slug)) || 0; } catch {}
  const paint = (n) => $$('button', box).forEach(b => b.classList.toggle('on', Number(b.dataset.vote) <= n));
  if (voted) {
    paint(voted);
    if (note) { note.textContent = `إنت قيّمت التطبيق ${voted} من 5 — شكرًا!`; note.classList.add('ok'); }
  }
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-vote]');
    if (!b) return;
    const n = Number(b.dataset.vote);
    if (voted) {
      if (note) note.textContent = `إنت قيّمت التطبيق ${voted} من 5 قبل كده — التقييم بيتحسب مرة واحدة.`;
      return;
    }
    voted = n;
    paint(n);
    try { localStorage.setItem('yr:voted:' + slug, String(n)); } catch {}
    if (note) { note.textContent = 'بنحفظ تقييمك…'; note.classList.remove('ok'); }
    counterHit(slug, 'r' + n);
    try { sessionStorage.removeItem('yr:counts:v2'); } catch {}
    setTimeout(async () => {
      const counts = await loadCounts([slug]);
      paintCounts(counts);
      if (note) { note.textContent = `شكرًا! تقييمك ${n} من 5 اتسجل.`; note.classList.add('ok'); }
    }, 1200);
  });
}

/* ---------------- مشاركة ---------------- */
$$('[data-share]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const name = btn.dataset.share;
    const url = location.href;
    try {
      if (navigator.share) { await navigator.share({ title: name + ' — YR', url }); return; }
      await navigator.clipboard.writeText(url);
      btn.textContent = 'اتنسخ اللينك ✓';
    } catch {}
  });
});

/* ---------------- التعليقات (Disqus) ---------------- */
function initDisqus() {
  const host = $('[data-disqus]');
  if (!host) return;
  const slug = host.dataset.slug;
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    const url = location.origin + location.pathname;
    window.disqus_config = function () {
      this.page.url = url;
      this.page.identifier = 'yr-app-' + slug;
      this.page.title = document.title;
      this.language = 'ar';
    };
    host.innerHTML = '<div id="disqus_thread"></div>';
    const s = document.createElement('script');
    s.src = 'https://youssef-raga-store.disqus.com/embed.js';
    s.setAttribute('data-timestamp', String(Date.now()));
    s.async = true;
    (document.head || document.body).appendChild(s);
  };
  const btn = $('[data-disqus-load]', host);
  if (btn) btn.addEventListener('click', load);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: '400px' });
    io.observe(host);
  }
}

/* ---------------- تشغيل فيديو المعاينة ---------------- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-video-play]');
  if (!btn) return;
  const box = btn.closest('[data-video-box]');
  const v = box && box.querySelector('video');
  if (!v) return;
  v.muted = false;
  box.classList.add('playing');
  const p = v.play();
  if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); });
});
$$('[data-video-box] video').forEach(v => {
  v.addEventListener('pause', () => { const b = v.closest('[data-video-box]'); if (b && v.currentTime === 0) b.classList.remove('playing'); });
  v.addEventListener('play', () => { const b = v.closest('[data-video-box]'); if (b) b.classList.add('playing'); });
});

/* ---------------- كبّر الصور ---------------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-zoom]');
  if (!a) return;
  e.preventDefault();
  window.open(a.dataset.zoom, '_blank', 'noopener');
});

/* ---------------- فورم الإبلاغ / طلب الشغل ---------------- */
function initForms() {
  const wa = (text) => window.open('https://wa.me/201141839518?text=' + encodeURIComponent(text), '_blank', 'noopener');
  const report = $('#reportForm');
  if (report) {
    const sel = $('#rfApp');
    const p = new URLSearchParams(location.search).get('app');
    if (p && sel) sel.value = p;
    report.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#rfErr');
      const kind = $('#rfKind').value;
      const app = sel ? sel.options[sel.selectedIndex].textContent : '';
      const details = $('#rfDetails').value.trim();
      const device = $('#rfDevice').value.trim();
      const name = $('#rfName').value.trim();
      if (details.length < 5) {
        if (err) { err.textContent = 'اكتب المشكلة بالتفصيل شوية عشان أقدر أساعدك.'; err.classList.add('show'); }
        $('#rfDetails').focus();
        return;
      }
      if (err) err.classList.remove('show');
      const lines = ['بلاغ من متجر YR', 'النوع: ' + kind, 'التطبيق: ' + (app || 'مش محدد'), 'التفاصيل: ' + details];
      if (device) lines.push('الجهاز: ' + device);
      if (name) lines.push('الاسم: ' + name);
      wa(lines.join('\n'));
    });
  }
  const request = $('#requestForm');
  if (request) {
    request.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#rqErr');
      const idea = $('#rqIdea').value.trim();
      if (idea.length < 10) {
        if (err) { err.textContent = 'اكتب فكرة المشروع في سطرين على الأقل عشان أقدر أرد عليك.'; err.classList.add('show'); }
        $('#rqIdea').focus();
        return;
      }
      if (err) err.classList.remove('show');
      const v = (id) => { const el = $(id); return el ? el.value.trim() : ''; };
      const lines = ['طلب مشروع من متجر YR', 'الاسم: ' + (v('#rqName') || 'بدون اسم'), 'نوع الشغل: ' + v('#rqType'), 'الفكرة: ' + idea];
      if (v('#rqFeatures')) lines.push('المميزات المطلوبة: ' + v('#rqFeatures').split('\n').filter(Boolean).join(' / '));
      if (v('#rqBudget')) lines.push('الميزانية: ' + v('#rqBudget'));
      if (v('#rqWhen')) lines.push('ميعاد يتمناه: ' + v('#rqWhen'));
      if (v('#rqContact')) lines.push('يرد عليّ على: ' + v('#rqContact'));
      toast('بنجهز رسالتك على واتساب…');
      wa(lines.join('\n'));
    });
  }

  const order = $('#orderForm');
  if (order) {
    order.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#ofErr');
      const name = $('#ofName').value.trim();
      const type = $('#ofType').value;
      const details = $('#ofDetails').value.trim();
      const budget = $('#ofBudget').value.trim();
      if (!details) {
        if (err) { err.textContent = 'اكتبلي تفاصيل الطلب الأول عشان أقدر أرد عليك.'; err.classList.add('show'); }
        $('#ofDetails').focus();
        return;
      }
      if (err) err.classList.remove('show');
      const lines = ['طلب شغل من متجر YR', 'الاسم: ' + (name || 'بدون اسم'), 'نوع الشغل: ' + type, 'التفاصيل: ' + details];
      if (budget) lines.push('الميزانية: ' + budget);
      wa(lines.join('\n'));
    });
  }
}


/* ---------------- المفضلة ---------------- */
const FAVKEY = 'yr:favs';
const favList = () => { try { const v = JSON.parse(localStorage.getItem(FAVKEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const favSave = (a) => { try { localStorage.setItem(FAVKEY, JSON.stringify(a)); } catch {} };

function paintFavs() {
  const list = favList();
  $$('[data-fav]').forEach(b => {
    const on = list.includes(b.dataset.fav);
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('on', on);
  });
  $$('[data-fav-count]').forEach(c => {
    c.hidden = !list.length;
    c.textContent = String(list.length);
  });
}

async function renderFavorites() {
  const grid = document.getElementById('favGrid');
  if (!grid) return;
  const empty = document.getElementById('favEmpty');
  let site;
  try { site = await loadSite(); } catch { return; }
  const list = favList();
  const apps = published(site.apps).filter(a => list.includes(a.slug));
  grid.innerHTML = apps.length ? gridHtml(apps, site.categories) : '';
  if (empty) empty.classList.toggle('show', apps.length === 0);
  paintFavs();
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  e.preventDefault();
  const slug = b.dataset.fav;
  const list = favList();
  const i = list.indexOf(slug);
  if (i >= 0) { list.splice(i, 1); toast('اتشال من المفضلة'); }
  else { list.push(slug); toast('اتحفظ في المفضلة'); }
  favSave(list);
  paintFavs();
  if (PAGE === 'favorites') renderFavorites();
});

/* ---------------- الإشعارات ---------------- */
const SEENKEY = 'yr:notif-seen';

function snapshotOf(site) {
  const o = {};
  published(site.apps).forEach(a => { o[a.slug] = { v: a.version || '', u: a.updated || '', n: a.name }; });
  return o;
}
function readSeen() {
  try { const raw = localStorage.getItem(SEENKEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function writeSeen(snap) { try { localStorage.setItem(SEENKEY, JSON.stringify(snap)); } catch {} }

function diffOf(site, seen) {
  const out = [];
  published(site.apps).forEach(a => {
    const s = seen[a.slug];
    if (!s) out.push({ app: a, kind: 'new' });
    else if (s.v !== (a.version || '') || s.u !== (a.updated || '')) out.push({ app: a, kind: 'update', from: s.v });
  });
  return out;
}

function paintBell(count) {
  $$('[data-bell-count]').forEach(c => { c.hidden = !count; c.textContent = String(count); });
}

async function initNotifications() {
  let site;
  try { site = await loadSite(); } catch { return; }
  const snap = snapshotOf(site);
  const seen = readSeen();
  const hasBell = !!$('[data-bell-count]');
  const btn = $('#markRead');
  if (btn) btn.addEventListener('click', () => {
    writeSeen(snap);
    paintBell(0);
    renderNotifList(site, []);
    toast('اتعلّم الكل كمقروء');
  });
  if (!seen) {
    // أول زيارة: بنسجّل الوضع الحالي من غير ما نعمل إشعارات وهمية
    writeSeen(snap);
    paintBell(0);
    if (PAGE === 'notifications') renderNotifList(site, []);
    return;
  }
  const diff = diffOf(site, seen);
  if (hasBell) paintBell(diff.length);
  if (PAGE === 'notifications') renderNotifList(site, diff);
}

function renderNotifList(site, diff) {
  const box = document.getElementById('notifList');
  const empty = document.getElementById('notifEmpty');
  if (!box) return;
  box.innerHTML = diff.map(({ app, kind, from }) => `
    <article class="updcard">
      <img src="${esc(app.icon)}" alt="" width="56" height="56" loading="lazy" decoding="async">
      <div>
        <h3><a href="app-${esc(app.slug)}.html">${esc(app.name)}</a> <span class="pill">${kind === 'new' ? 'جديد' : 'تحديث'}</span></h3>
        <div class="when">${esc(fmtDate(app.updated))}${kind === 'update' && from ? ` · الإصدار ${esc(from)} ← ${esc(app.version)}` : ` · الإصدار ${esc(app.version)}`}</div>
        <p class="prose" style="margin-top:6px">${esc(app.tagline || app.description || '')}</p>
      </div>
    </article>`).join('');
  if (empty) empty.classList.toggle('show', diff.length === 0);
}

/* ---------------- تشغيل المفضلة والإشعارات ---------------- */
paintFavs();
renderFavorites();
initNotifications();

/* ---------------- تشغيل ---------------- */
(function main() {
  document.documentElement.dataset.js = 'on';
  initBrowse();
  initRating();
  initDisqus();
  initForms();

  loadSite().then(async (site) => {
    if (site.site && site.site.counters) COUNTERS = site.site.counters;
    const slugs = (site.apps || []).filter(a => a.status === 'published').map(a => a.slug);
    // لو الـJSON على النت أحدث من اللي اتبنت بيه الصفحة، نرسم من جديد
    if (site.version && VERSION && site.version !== VERSION) {
      const grid = $('#grid');
      if (grid) grid.innerHTML = gridHtml(site.apps.filter(a => a.status === 'published'), site.categories);
      const slot = $('[data-app-slot]');
      if (slot && SLUG) {
        const app = (site.apps || []).find(a => a.slug === SLUG);
        if (app) slot.innerHTML = appDetailHtml(app, { ...site.site, categories: site.categories, apps: site.apps, roadmap: site.roadmap || [] });
      }
    }
    idle(async () => {
      const counts = await loadCounts(slugs);
      paintCounts(counts);
    });
  }).catch(() => {});
})();
