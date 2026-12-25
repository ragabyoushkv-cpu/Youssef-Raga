/* فحص لينكات التحميل — node check-links.mjs
   بيفحص كل لينك في data/apps.json (APK / نسخة المتصفح / الأيقونة / الصور)
   وبيقارن حجم الـAPK بالحجم المكتوب في الملف. */
import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(new URL('./data/apps.json', import.meta.url), 'utf8'));
const base = data.site.baseUrl;
const abs = (u) => (/^https?:/.test(u) ? u : base + u.replace(/^\//, ''));
const rows = [];
let bad = 0;

for (const app of data.apps) {
  const checks = [['APK', app.apk, app.sizeBytes], ['نسخة المتصفح', app.web], ['أيقونة', app.icon],
    ...(app.screenshots || []).map((s, i) => ['صورة ' + (i + 1), s.src])];
  for (const [label, url, expect] of checks) {
    if (!url) continue;
    const target = abs(url);
    try {
      const r = await fetch(target, { method: 'HEAD', redirect: 'follow' });
      const len = Number(r.headers.get('content-length') || 0);
      let note = r.ok ? 'OK' : 'FAIL ' + r.status;
      if (r.ok && expect && len && len !== Number(expect)) note = `OK بس الحجم ${len} ≠ ${expect}`;
      if (!r.ok) bad++;
      rows.push({ app: app.name, label, url: target, status: r.status, size: len, note });
    } catch (e) {
      bad++;
      rows.push({ app: app.name, label, url: target, status: 0, size: 0, note: 'ERR ' + e.message });
    }
  }
}
console.log(rows.map(r => `${r.status || 'ERR'}  ${r.app} · ${r.label} · ${r.note}  ${r.url}`).join('\n'));
console.log(`\n${rows.length} لينك — ${bad} مشكلة`);
process.exit(bad ? 1 : 0);
