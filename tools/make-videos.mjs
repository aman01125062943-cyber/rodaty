/* عالم حمزة — بيبني videos.json من RSS القناة. من غير مفاتيح ولا OAuth.
   لو الـfeed وقع أو رجّع صفر فيديوهات، الملف القديم بيفضل زي ما هو (مش بنكتب ملف فاضي). */
import { readFile, writeFile } from 'node:fs/promises';

const CHANNEL = 'UC1ttJf-3zrjQTsKtXjKQWPA';
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`;
const MAX = 12;
const UA = 'Mozilla/5.0 (compatible; alamhamza-videos/1.0)';

const unescape = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();

const mmss = (sec) => {
  const n = Number(sec);
  if (!Number.isFinite(n) || n <= 0) return '';
  const m = Math.floor(n / 60), s = n % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'ar,en' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

/* المدد من صفحة القناة نفسها (شارة المدة على كل فيديو) — طلب واحد لكل الفيديوهات */
async function channelDurations() {
  const map = new Map();
  try {
    const html = await get(`https://www.youtube.com/channel/${CHANNEL}/videos`);
    const re = /"text":"(\d{1,2}:\d{2})","badgeStyle"[\s\S]{0,400}?"animationActivationTargetId":"([A-Za-z0-9_-]{11})"/g;
    let m;
    while ((m = re.exec(html))) map.set(m[2], m[1]);
  } catch (e) {
    console.error(`channel page failed: ${e.message}`);
  }
  return map;
}

async function watchDuration(videoId) {
  try {
    const html = await get(`https://www.youtube.com/watch?v=${videoId}`);
    const m = html.match(/"lengthSeconds":"(\d+)"/);
    return m ? mmss(m[1]) : '';
  } catch (e) {
    return '';
  }
}

/* عنوان الكارت: من غير لاحقة القناة عشان يفضل قصير */
const cleanTitle = (t) => t.replace(/\s*\|\s*عالم حمزة وتسنيم وسجدة\s*$/u, '').trim();

/* الـfeed ساعات بيرجع 503 مؤقت — بنجرّب ٣ مرات قبل ما نستسلم */
let xml = '';
for (let attempt = 1; attempt <= 3; attempt++) {
  try { xml = await get(FEED); break; }
  catch (e) {
    console.error(`feed attempt ${attempt} failed: ${e.message}`);
    if (attempt === 3) { console.error('keeping the last videos.json'); process.exit(1); }
    await new Promise((r) => setTimeout(r, attempt * 5000));
  }
}

const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, body]) => {
  const id = (body.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
  const title = unescape((body.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  const published = (body.match(/<published>([^<]+)<\/published>/) || [])[1] || '';
  const channel = (body.match(/<yt:channelId>([^<]+)<\/yt:channelId>/) || [])[1];
  return { id, title, published, channel };
}).filter((e) => /^[A-Za-z0-9_-]{11}$/.test(e.id || '') && e.channel === CHANNEL && e.title);

if (!entries.length) {
  console.error('feed returned no videos — keeping the last videos.json');
  process.exit(1);
}

let old = [];
try { old = JSON.parse(await readFile('videos.json', 'utf8')); } catch {}
const known = new Map((Array.isArray(old) ? old : []).map((v) => [v.id, v]));

entries.sort((a, b) => (a.published < b.published ? 1 : -1));
const chDur = await channelDurations();
const items = [];
for (const e of entries.slice(0, MAX)) {
  const prev = known.get(e.id);
  const d = (prev && prev.duration) || chDur.get(e.id) || (await watchDuration(e.id));
  if (!d) { console.error(`no duration for ${e.id} — leaving it out this run`); continue; }
  items.push({ id: e.id, title: cleanTitle(e.title), duration: d, url: `https://www.youtube.com/watch?v=${e.id}` });
}

if (!items.length) {
  console.error('nothing usable in the feed — keeping the last videos.json');
  process.exit(1);
}

const next = JSON.stringify(items, null, 2) + '\n';
const before = JSON.stringify(Array.isArray(old) ? old : null);
if (before === JSON.stringify(items)) {
  console.log(`no change (${items.length} videos)`);
  process.exit(0);
}

await writeFile('videos.json', next, 'utf8');

// الفيديو الجديد مش هيوصل للتطبيق غير لما رقم النسخة يتغيّر (الملف بيتقرأ بـ?v=ASSET_V)
const index = await readFile('index.html', 'utf8');
const cur = (index.match(/window\.ASSET_V = '(\d+)'/) || [])[1];
if (!cur) { console.error('ASSET_V not found — videos.json written, version not bumped'); process.exit(0); }
const v = String(Number(cur) + 1);
await writeFile('index.html', index
  .replace(`window.ASSET_V = '${cur}'`, `window.ASSET_V = '${v}'`)
  .replaceAll(`?v=${cur}`, `?v=${v}`), 'utf8');
const sw = await readFile('sw.js', 'utf8');
await writeFile('sw.js', sw.replaceAll(`rodaty-v${cur}`, `rodaty-v${v}`), 'utf8');
console.log(`wrote ${items.length} videos, version ${cur} -> ${v}`);
