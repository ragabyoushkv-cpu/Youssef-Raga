/* ==========================================================================
   render.js — الدوال اللي بتبني HTML من data/apps.json
   نفس الملف بيستخدمه build.mjs (وقت البناء) و store.js (وقت التشغيل)،
   عشان الصفحة الاستاتيكية والنسخة اللي بتترسم بالجافاسكريبت يطلعوا زي بعض.
   ========================================================================== */

export const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export function fmtDate(iso) {
  if (!iso) return '';
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function fmtBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1048576) return (b / 1048576).toFixed(2).replace(/0$/, '') + ' MB';
  if (b >= 1024) return (b / 1024).toFixed(0) + ' KB';
  return b + ' B';
}

export const fmtNum = (n) => (Number(n) || 0).toLocaleString('en-US');

export function daysSince(iso) {
  if (!iso) return 9999;
  const t = Date.parse(iso + 'T00:00:00Z');
  if (!t) return 9999;
  return Math.floor((Date.now() - t) / 86400000);
}

export const isNew = (app, days = 21) => daysSince(app.updated) <= days;

export const published = (apps) => (apps || []).filter(a => a.status === 'published');

export const catOf = (cats, slug) => (cats || []).find(c => c.slug === slug) || { slug, name: slug, emoji: '✨', desc: '' };

export const typeLabel = (t) => (t === 'game' ? 'لعبة' : 'تطبيق');

/* ---------------- أيقونات SVG ---------------- */
const P = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`;
export const ICONS = {
  sparkle: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z')}${P('M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z')}</svg>`,
  tag: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M20.6 13.4 13 21a2 2 0 0 1-2.8 0L3 13.8V4h9.8l7.8 7.8a1.6 1.6 0 0 1 0 1.6Z')}${P('M8 8h.01')}</svg>`,
  flame: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M12 21c3.9 0 6.5-2.5 6.5-6 0-4.5-4.6-6.3-4-12-3 1.4-5 4.4-5 7 0 1.4.5 2.3.5 3 0 1-.7 1.6-1.5 1.6-1 0-1.6-.9-1.6-2.1C5 15 7.4 21 12 21Z')}</svg>`,
  chat: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.9-.9L3 21l1.9-4.9a8.4 8.4 0 0 1-.9-3.9 8.4 8.4 0 0 1 8.4-8.4 8.4 8.4 0 0 1 8.6 8.4Z')}</svg>`,
  camera: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M3.5 8.5h2.2l1.4-2.2h9.8l1.4 2.2h2.2v10H3.5z')}${P('M12 16.4a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z')}</svg>`,
  book: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M4 5.2c2.4-.9 4.6-.9 8 0v13.6c-3.4-.9-5.6-.9-8 0z')}${P('M20 5.2c-2.4-.9-4.6-.9-8 0v13.6c3.4-.9 5.6-.9 8 0z')}</svg>`,
  mosque: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M5 20v-6.5a7 7 0 0 1 14 0V20')}${P('M3 20h18')}${P('M12 4v2.5')}${P('M12 14.5a2 2 0 0 1 2 2V20h-4v-3.5a2 2 0 0 1 2-2Z')}</svg>`,
  gamepad: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.6 3A2.8 2.8 0 0 1 16 18l-1.6-1.6H9.6L8 18a2.8 2.8 0 0 1-4.3-1.6l-.6-3A4.5 4.5 0 0 1 7.5 8Z')}${P('M7.5 11.5v2.4M6.3 12.7h2.4')}${P('M15.6 12h.01M17.6 13.6h.01')}</svg>`,
  toolbox: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico">${P('M3.5 9.5h17v9.2h-17z')}${P('M9 9.5V6.8A1.3 1.3 0 0 1 10.3 5.5h3.4A1.3 1.3 0 0 1 15 6.8v2.7')}${P('M3.5 13.5h17')}</svg>`,
  download: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4.5v10.4M12 15l4.2-4.2M12 15l-4.2-4.2M5.5 19.5h13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`
};
const CAT_ICON = { education: 'book', islamic: 'mosque', games: 'gamepad', tools: 'toolbox' };
export const catIcon = (slug) => ICONS[CAT_ICON[slug] || 'tag'];

/* ---------------- نجوم ---------------- */
export function starsHtml(sum, count, cls = '') {
  const avg = count > 0 ? sum / count : 0;
  const pct = Math.max(0, Math.min(100, (avg / 5) * 100));
  const label = count > 0 ? `${avg.toFixed(1)} من 5 — ${count} تقييم` : 'لسه مفيش تقييم';
  return `<span class="stars ${cls}" role="img" aria-label="${esc(label)}"><span class="base">★★★★★</span><span class="fill" style="--pct:${pct.toFixed(1)}%">★★★★★</span></span>`;
}

/* ---------------- كارت التطبيق ---------------- */
export function cardHtml(app, cats) {
  const c = catOf(cats, app.category);
  const fresh = isNew(app);
  const dl = app.apk
    ? `<a class="download" href="${esc(app.apk)}" download data-dlhit="${esc(app.slug)}">تحميل APK ${ICONS.download}</a>`
    : `<button class="download" disabled>قريبًا</button>`;
  const inst = app.web
    ? `<a class="install" href="${esc(app.web)}" target="_blank" rel="noopener">تثبيت</a>`
    : '';
  const base = app.ratingBase || { sum: 0, count: 0 };
  return `<article class="card" data-slug="${esc(app.slug)}" data-type="${esc(app.type)}" data-cat="${esc(app.category)}"
    data-name="${esc(app.name)}" data-search="${esc([app.name, app.tagline, app.description, c.name, ...(app.features || [])].join(' '))}"
    data-date="${esc(app.updated)}" data-dl="${Number(app.sizeBytes) || 0}">
    <a class="card-main" href="app-${esc(app.slug)}.html" aria-label="${esc(app.name)} — ${esc(typeLabel(app.type))}">
      <div class="appicon"><img src="${esc(app.icon)}" alt="" width="96" height="96" loading="lazy" decoding="async"></div>
      <div class="cardtop"><span class="tag ${app.type === 'game' ? 'game' : ''}">${esc(c.name)}</span>${fresh ? '<span class="badge-new">جديد</span>' : ''}</div>
      <h3>${esc(app.name)}</h3>
      <p class="carddesc">${esc(app.tagline || app.description)}</p>
    </a>
    <button class="fav" type="button" data-fav="${esc(app.slug)}" aria-pressed="false" aria-label="ضيف ${esc(app.name)} للمفضلة" title="المفضلة">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z"/></svg>
    </button>
    <div class="cardmeta">
      <span class="rating-line" data-rating="${esc(app.slug)}">${starsHtml(base.sum, base.count)}<span class="rc">${base.count ? fmtNum(base.count) : ''}</span></span>
      <span class="dl-line" data-dl-line="${esc(app.slug)}"></span>
    </div>
    <div class="cardfoot">${dl}${inst}</div>
  </article>`;
}

export const gridHtml = (apps, cats) => (apps || []).map(a => cardHtml(a, cats)).join('\n');

/* ---------------- كروت التصنيفات ---------------- */
export function catCardsHtml(cats, apps) {
  const pub = published(apps);
  return (cats || []).filter(c => !c.hideWhenEmpty || pub.some(a => a.category === c.slug)).map(c => {
    const n = pub.filter(a => a.category === c.slug).length;
    return `<a class="catcard" href="category-${esc(c.slug)}.html">
      <span class="emo">${catIcon(c.slug)}</span>
      <b>${esc(c.name)}</b>
      <span>${esc(c.desc || '')}</span>
      <span class="n">${n ? n + ' ' + (n === 1 ? 'تطبيق' : 'تطبيقات') : 'قريبًا'}</span>
    </a>`;
  }).join('\n');
}

/* ---------------- سجل التحديثات ---------------- */
export function changelogHtml(app, freshDays = 21) {
  const list = (app.changelog || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  if (!list.length) return '<p class="prose">مفيش تحديثات مسجّلة لسه.</p>';
  return `<ol class="changelog">${list.map((r, i) => `
    <li>
      <div class="ch-head"><b>الإصدار ${esc(r.version)}</b><time datetime="${esc(r.date)}">${esc(fmtDate(r.date))}</time>${i === 0 && isNew({ updated: r.date }, freshDays) ? '<span class="badge-new">آخر تحديث</span>' : ''}</div>
      ${(r.notes || []).length ? `<ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    </li>`).join('')}</ol>`;
}

/* ---------------- جدول المعلومات ---------------- */
export function specHtml(app, site) {
  const c = catOf(site.categories, app.category);
  const rows = [
    ['الحجم', fmtBytes(app.sizeBytes)],
    ['الإصدار', app.version || '—'],
    ['آخر تحديث', fmtDate(app.updated)],
    ['التصنيف', c.name],
    ['النوع', typeLabel(app.type)],
    ['اسم الحزمة', app.package ? `<code dir="ltr">${esc(app.package)}</code>` : '—'],
    ['المطوّر', esc(site.owner.name)],
    ['نظام التشغيل', 'أندرويد']
  ];
  return `<dl class="spec">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
}

/* ---------------- صفحة التطبيق: المحتوى ---------------- */
export function appDetailHtml(app, site) {
  const cats = site.categories;
  const c = catOf(cats, app.category);
  const fresh = isNew(app);
  const shots = (app.screenshots || []).map(s =>
    `<a href="${esc(s.src)}" data-zoom="${esc(s.src)}"><img src="${esc(s.src)}" alt="${esc(s.alt || app.name)}" width="220" height="476" loading="lazy" decoding="async"></a>`).join('');
  const base = app.ratingBase || { sum: 0, count: 0 };
  const related = published(site.apps).filter(a => a.slug !== app.slug).slice(0, 3);
  return `
  <nav class="crumbs" aria-label="مسار الصفحة">
    <a href="${esc(site.home)}">الرئيسية</a><span class="sep">/</span>
    <a href="category-${esc(c.slug)}.html">${esc(c.name)}</a><span class="sep">/</span>
    <span aria-current="page">${esc(app.name)}</span>
  </nav>

  <section class="apphead">
    <img class="appicon-lg" src="${esc(app.icon)}" alt="أيقونة ${esc(app.name)}" width="170" height="170">
    <div>
      <div class="cardtop" style="justify-content:flex-start;gap:10px">
        <span class="tag ${app.type === 'game' ? 'game' : ''}">${esc(c.name)}</span>
        ${fresh ? '<span class="badge-new">جديد</span>' : ''}
        <span class="tag" style="background:#ffffff0d;color:#b9adcd">${esc(typeLabel(app.type))}</span>
      </div>
      <h1>${esc(app.name)}</h1>
      ${app.fullName && app.fullName !== app.name ? `<div class="fullname">${esc(app.fullName)}</div>` : ''}
      <p class="tagline">${esc(app.tagline)}</p>
      <div class="metarow">
        <div class="m"><span>الإصدار</span><b dir="ltr">${esc(app.version || '—')}</b></div>
        <div class="m"><span>الحجم</span><b dir="ltr">${esc(fmtBytes(app.sizeBytes))}</b></div>
        <div class="m"><span>آخر تحديث</span><b>${esc(fmtDate(app.updated))}</b></div>
        <div class="m"><span>التقييم</span><b><span data-rating-big="${esc(app.slug)}">${starsHtml(base.sum, base.count)}</span></b></div>
      </div>
      <div class="cta">
        ${app.apk ? `<a class="btn primary" href="${esc(app.apk)}" download data-dlhit="${esc(app.slug)}">تحميل APK (${esc(fmtBytes(app.sizeBytes))})
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4.5v10.4M12 15l4.2-4.2M12 15l-4.2-4.2M5.5 19.5h13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>` : ''}
        ${app.web ? `<a class="btn secondary" href="${esc(app.web)}" target="_blank" rel="noopener">${esc(app.webLabel || 'تثبيت في المتصفح')}</a>` : ''}
        <button class="btn ghost" type="button" data-fav="${esc(app.slug)}" aria-pressed="false" aria-label="ضيف ${esc(app.name)} للمفضلة">
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
          المفضلة</button>
        <button class="btn ghost" type="button" data-share="${esc(app.name)}" aria-label="شارك التطبيق">
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.7 13.3l6.6 3.4M15.3 7.3L8.7 10.7M18 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM11 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM18 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          شارك</button>
      </div>
      <div class="trust">
        <span>${ICONS.check} من غير حساب ولا تسجيل</span>
        <span>${ICONS.check} ملف APK مباشر</span>
        <span>${ICONS.check} بيشتغل أوفلاين</span>
      </div>
    </div>
  </section>

  ${(shots || app.video) ? `<section class="section" style="padding:26px 0 6px">
    <div class="section-head"><div><h2>${ICONS.camera} ${app.video ? 'فيديو وصور من التطبيق' : 'صور من التطبيق'}</h2><div class="sub">${app.video ? 'شوف التطبيق قبل ما تحمّله' : 'اسحب لليسار تشوف الباقي'}</div></div></div>
    ${app.video ? `<div class="videobox" data-video-box>
      <video muted loop playsinline controls preload="metadata" ${(app.screenshots || [])[0] ? `poster="${esc(app.screenshots[0].src)}"` : ''}><source src="${esc(app.video)}" type="video/mp4">المتصفح بتاعك مش بيدعم الفيديو — تقدر تحمّله من <a href="${esc(app.video)}">هنا</a>.</video>
      <button class="videoplay" type="button" data-video-play aria-label="شغّل الفيديو التعريفي">
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
        <span>شوف التطبيق شغال</span>
      </button>
    </div>` : ''}
    ${shots ? `<div class="shots-wrap"><div class="shots">${shots}</div></div>` : ''}
  </section>` : ''}

  <div class="appbody">
    <div>
      <section class="panel">
        <h2>الوصف</h2>
        <div class="prose"><p>${esc(app.description)}</p></div>
        ${(app.features || []).length ? `<h2 style="margin-top:20px">أهم المميزات</h2><ul class="feats">${app.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
      </section>

      <section class="panel" id="updates">
        <h2>سجل الإصدارات</h2>
        ${changelogHtml(app)}
        <p class="sub" style="margin-top:12px">عايز تعرف الجاي؟ شوف <a href="roadmap.html" style="color:#c79bff;text-decoration:underline">خارطة الطريق</a>.</p>
      </section>
      ${(() => { const rm = (site.roadmap || []).filter(r => r.app === app.slug && r.status !== 'done'); return rm.length ? `<section class="panel">
        <h2>شغال عليه دلوقتي</h2>
        <ul class="feats">${rm.map(r => `<li><b>${esc(r.title)}</b>${r.note ? ' — ' + esc(r.note) : ''}</li>`).join('')}</ul>
      </section>` : ''; })()}

      <section class="panel" id="rate">
        <h2>قيّم التطبيق</h2>
        <div class="ratebox">
          <div class="ratebig">
            <span class="num" data-avg="${esc(app.slug)}">${base.count ? (base.sum / base.count).toFixed(1) : '—'}</span>
            <div>
              <div data-rating-big2="${esc(app.slug)}">${starsHtml(base.sum, base.count, 'stars-lg')}</div>
              <div class="meta" data-rcount="${esc(app.slug)}">${base.count ? fmtNum(base.count) + ' تقييم' : 'لسه مفيش تقييمات'}</div>
            </div>
          </div>
          <div class="ratebtns" role="group" aria-label="اختار عدد النجوم" data-ratebtns="${esc(app.slug)}">
            ${[1,2,3,4,5].map(n => `<button type="button" data-vote="${n}" aria-label="${n} من 5">★</button>`).join('')}
          </div>
          <p class="ratenote" data-ratenote="${esc(app.slug)}">دوس على النجوم وقولنا رأيك — التقييم بيتحفظ على طول.</p>
        </div>
      </section>

      <section class="panel" id="comments">
        <h2>التعليقات</h2>
        <div class="comments" data-disqus data-slug="${esc(app.slug)}">
          <div class="dsq-load">
            <span>التعليقات بتفتح لما توصلها…</span>
            <button class="btn sm secondary" type="button" data-disqus-load>حمّل التعليقات</button>
          </div>
        </div>
      </section>
    </div>

    <aside>
      <section class="panel">
        <h2>معلومات التطبيق</h2>
        ${specHtml(app, site)}
      </section>
      <section class="panel">
        <h2>عندك مشكلة؟</h2>
        <p class="prose" style="font-size:13px">لو التطبيق مش راضي يتثبت أو فيه حاجة مش شغالة، ابعتلنا وهنرد عليك.</p>
        <a class="btn secondary sm" style="margin-top:12px;width:100%" href="report.html?app=${esc(app.slug)}">بلّغ عن مشكلة</a>
      </section>
      ${related.length ? `<section class="panel">
        <h2>جرّب كمان</h2>
        <div style="display:grid;gap:10px">
          ${related.map(a => `<a href="app-${esc(a.slug)}.html" style="display:flex;gap:10px;align-items:center">
            <img src="${esc(a.icon)}" alt="" width="40" height="40" style="border-radius:11px;background:#0a0714" loading="lazy">
            <span><b style="font-size:13.5px;display:block">${esc(a.name)}</b><span style="font-size:11.5px;color:var(--dim)">${esc(catOf(cats, a.category).name)} · ${esc(fmtBytes(a.sizeBytes))}</span></span>
          </a>`).join('')}
        </div>
      </section>` : ''}
    </aside>
  </div>`;
}

/* ---------------- قايمة التحديثات ---------------- */
export function updatesListHtml(site) {
  const rows = [];
  published(site.apps).forEach(app => {
    (app.changelog || []).forEach(r => rows.push({ app, r }));
  });
  rows.sort((a, b) => (b.r.date || '').localeCompare(a.r.date || ''));
  if (!rows.length) return '<p class="prose">مفيش تحديثات لسه.</p>';
  return `<div class="upd">${rows.map(({ app, r }) => `
    <article class="updcard">
      <img src="${esc(app.icon)}" alt="" width="56" height="56" loading="lazy" decoding="async">
      <div>
        <h3><a href="app-${esc(app.slug)}.html">${esc(app.name)}</a> <span style="color:#9b8fb5;font-size:12px">· الإصدار ${esc(r.version)}</span></h3>
        <div class="when">${esc(fmtDate(r.date))}</div>
        ${(r.notes || []).length ? `<ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      </div>
    </article>`).join('')}</div>`;
}

/* ---------------- العدادات ---------------- */
export const counterKey = (slug, kind) => `${slug}-${kind}`;
export const counterUrl = (cfg, slug, kind, hit = false) =>
  `${cfg.base}/${hit ? 'hit' : 'get'}/${cfg.namespace}/${encodeURIComponent(counterKey(slug, kind))}`;

/* ==========================================================================
   أقسام جديدة: تطبيق الأسبوع، الأخبار، خارطة الطريق، قريبًا، الأعمال، المقارنة
   ========================================================================== */

const RM_LABEL = { done: 'خلص', now: 'شغال عليه', next: 'بعد كده' };

/* ---------------- تطبيق الأسبوع ---------------- */
export function weeklyPick(site) {
  const w = site.weekly || {};
  const pub = published(site.apps);
  if (!pub.length) return null;
  const app = pub.find(a => a.slug === w.slug) || pub[0];
  return app ? { app, note: w.note || '', weekOf: w.weekOf || '' } : null;
}

export function weeklyHtml(site) {
  const pick = weeklyPick(site);
  if (!pick) return '';
  const { app, note, weekOf } = pick;
  const c = catOf(site.categories, app.category);
  return `<section class="wrap section" style="padding-top:0">
  <div class="weekly">
    <div class="weekly-copy">
      <span class="eyebrow">${ICONS.sparkle} تطبيق الأسبوع</span>
      <h2><a href="app-${esc(app.slug)}.html">${esc(app.name)}</a></h2>
      <p class="prose">${esc(note || app.tagline || app.description)}</p>
      <div class="weekly-meta">
        <span>${esc(c.name)}</span><span>·</span><span dir="ltr">${esc(fmtBytes(app.sizeBytes))}</span><span>·</span><span>إصدار <span dir="ltr">${esc(app.version || '—')}</span></span>
        ${weekOf ? `<span>·</span><span>أسبوع ${esc(fmtDate(weekOf))}</span>` : ''}
      </div>
      <div class="actions">
        <a class="btn primary" href="app-${esc(app.slug)}.html">شوف التطبيق</a>
        ${app.apk ? `<a class="btn secondary" href="${esc(app.apk)}" download data-dlhit="${esc(app.slug)}">تحميل APK</a>` : ''}
      </div>
    </div>
    <a class="weekly-icon" href="app-${esc(app.slug)}.html" aria-label="${esc(app.name)}">
      <img src="${esc(app.icon)}" alt="أيقونة ${esc(app.name)}" width="150" height="150" loading="lazy" decoding="async">
    </a>
  </div>
</section>`;
}

/* ---------------- الأخبار ---------------- */
export function newsCardsHtml(items, limit = 0) {
  const list = (items || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const use = limit ? list.slice(0, limit) : list;
  if (!use.length) return '';
  return `<div class="news">${use.map(n => `
    <article class="newscard">
      <div class="news-head"><span class="pill">${esc(n.tag || 'خبر')}</span><time datetime="${esc(n.date)}">${esc(fmtDate(n.date))}</time></div>
      <h3>${esc(n.title)}</h3>
      <p class="prose">${esc(n.body)}</p>
    </article>`).join('')}</div>`;
}

/* ---------------- خارطة الطريق ---------------- */
export function roadmapHtml(items) {
  const list = items || [];
  if (!list.length) return '<p class="prose">مفيش حاجات معلنة دلوقتي.</p>';
  const order = { now: 0, next: 1, done: 2 };
  const sorted = list.slice().sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  return `<ol class="roadmap">${sorted.map(r => `
    <li class="rm ${esc(r.status || 'next')}">
      <span class="rm-dot" aria-hidden="true"></span>
      <div>
        <div class="rm-head"><b>${esc(r.title)}</b><span class="pill ${esc(r.status || 'next')}">${esc(RM_LABEL[r.status] || 'بعد كده')}</span></div>
        ${r.note ? `<p class="prose">${esc(r.note)}</p>` : ''}
        ${r.app ? `<a class="sub" href="app-${esc(r.app)}.html" style="color:#c79bff">شوف التطبيق ←</a>` : ''}
      </div>
    </li>`).join('')}</ol>`;
}

/* ---------------- قريبًا ---------------- */
export function soonCardsHtml(items) {
  const list = items || [];
  if (!list.length) return '<div class="empty show"><b>مفيش حاجة معلنة دلوقتي</b>أول ما يبقى فيه حاجة شغال عليها هتلاقيها هنا.</div>';
  return `<div class="grid">${list.map(s => `
    <article class="card sooncard">
      <div class="soonbadge">${esc(s.status || 'قريبًا')}</div>
      <h3>${esc(s.name)}</h3>
      <p class="carddesc">${esc(s.desc || '')}</p>
      <div class="cardmeta"><span class="pill">${esc(s.kind === 'game' ? 'لعبة' : s.kind === 'site' ? 'موقع' : 'تطبيق')}</span>${s.eta ? `<span class="sub">${esc(s.eta)}</span>` : ''}</div>
    </article>`).join('')}</div>`;
}

/* ---------------- معرض الأعمال ---------------- */
export function projectCardsHtml(projects) {
  const list = projects || [];
  if (!list.length) return '<p class="prose">مفيش مشاريع تانية مسجّلة لسه.</p>';
  return `<div class="grid">${list.map(p => `
    <a class="card projcard" href="project-${esc(p.slug)}.html">
      <div class="cardtop"><span class="tag">${esc(p.kind || 'مشروع')}</span><span class="pill">${esc(p.status || '')}</span></div>
      <h3>${esc(p.name)}</h3>
      <p class="carddesc">${esc(p.desc || '')}</p>
      <div class="cardmeta"><span class="sub">${esc(p.year || '')}</span>${(p.stack || []).length ? `<span class="sub">${esc((p.stack || []).slice(0, 3).join(' · '))}</span>` : ''}</div>
    </a>`).join('')}</div>`;
}

/* ---------------- المقارنة ---------------- */
export function compareTableHtml(site) {
  const apps = published(site.apps);
  if (apps.length < 2) return '<p class="prose">محتاج تطبيقين على الأقل عشان تعمل مقارنة.</p>';
  const row = (label, fn) => `<tr><th scope="row">${esc(label)}</th>${apps.map(a => `<td>${fn(a)}</td>`).join('')}</tr>`;
  const maxFeat = Math.max(...apps.map(a => (a.features || []).length), 0);
  return `<div class="cmp-wrap"><table class="cmp">
    <thead><tr><th scope="col">الخاصية</th>${apps.map(a => `<th scope="col"><a href="app-${esc(a.slug)}.html"><img src="${esc(a.icon)}" alt="" width="44" height="44" loading="lazy"><span>${esc(a.name)}</span></a></th>`).join('')}</tr></thead>
    <tbody>
      ${row('النوع', a => esc(typeLabel(a.type)))}
      ${row('التصنيف', a => esc(catOf(site.categories, a.category).name))}
      ${row('الحجم', a => `<span dir="ltr">${esc(fmtBytes(a.sizeBytes))}</span>`)}
      ${row('الإصدار', a => `<span dir="ltr">${esc(a.version || '—')}</span>`)}
      ${row('آخر تحديث', a => esc(fmtDate(a.updated)))}
      ${row('عدد المميزات', a => String((a.features || []).length))}
      ${row('تحميل APK', a => a.apk ? `<a class="btn sm primary" href="${esc(a.apk)}" download data-dlhit="${esc(a.slug)}">تحميل</a>` : '<span class="sub">—</span>')}
      ${row('في المتصفح', a => a.web ? `<a class="btn sm secondary" href="${esc(a.web)}" target="_blank" rel="noopener">افتح</a>` : '<span class="sub">—</span>')}
      ${Array.from({ length: maxFeat }, (_, i) => row('ميزة ' + (i + 1), a => (a.features || [])[i] ? esc(a.features[i]) : '<span class="sub">—</span>')).join('')}
    </tbody>
  </table></div>`;
}
