/* measure.js — قياس قبول على بيلد حقيقي (مش هارنس).
   الاستخدام: node tools/measure.js <URL> [--out /tmp/m.json]
   بيطبع JSON فيه: الأعمدة · أي عنصر x<0 · scrollWidth لكل container · أزرار<44 · نصوص<12
   · ارتفاع الـnav · هل آخر عنصر قابل للوصول · font-size/line-height للحرف الكبير. */
const path = require('path');
const puppeteer = require(process.env.PUPPETEER_PATH || '/tmp/wardtest/node_modules/puppeteer-core');

const URL_ = process.argv[2];
const OUT = (process.argv[3] === '--out' && process.argv[4]) ? process.argv[4] : null;
if (!URL_) { console.error('usage: node tools/measure.js <URL>'); process.exit(2); }

const SIZES = [[390, 844], [430, 932], [768, 1024], [1440, 900]];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function probe() {
  const docW = document.documentElement.clientWidth;
  const neg = [];
  document.querySelectorAll('body *').forEach(e => {
    if (e.offsetParent === null) return;
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.right > 0 && r.left < -1) neg.push({ cls: String(e.className).slice(0, 30), x: Math.round(r.left) });
  });
  const containers = [];
  document.querySelectorAll('.m-list, .m-lessons, .m-main, #app').forEach(c => {
    if (c.scrollWidth > c.clientWidth + 2) containers.push({ cls: String(c.className).slice(0, 24), sw: c.scrollWidth, cw: c.clientWidth });
  });
  const smallBtns = [];
  document.querySelectorAll('button, a.btn, .m-btn').forEach(b => {
    if (b.offsetParent === null) return;
    const r = b.getBoundingClientRect();
    if (r.height > 0 && (r.height < 44 || r.width < 44)) smallBtns.push({ t: b.textContent.trim().slice(0, 12), w: Math.round(r.width), h: Math.round(r.height) });
  });
  const smallText = [];
  document.querySelectorAll('body *').forEach(e => {
    if (e.offsetParent === null) return;
    const has = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!has) return;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 12) smallText.push({ t: e.textContent.trim().slice(0, 14), fs: fs });
  });
  const nav = document.getElementById('tabs') || document.querySelector('nav, .m-nav');
  const navR = nav ? nav.getBoundingClientRect() : null;
  const big = document.querySelector('.sa-ch');
  const bigC = big ? getComputedStyle(big) : null;
  const bigR = big ? big.getBoundingClientRect() : null;
  /* آخر عنصر في المحتوى: هل تحت الشريط؟ */
  let lastReachable = null;
  const app = document.getElementById('app');
  if (app && app.lastElementChild) {
    const lr = app.lastElementChild.getBoundingClientRect();
    lastReachable = navR ? (lr.bottom <= navR.top + 2) : true;
  }
  return {
    bodyLen: (document.body.innerText || '').length,
    inputs: [...document.querySelectorAll('input')].filter(i=>i.offsetParent!==null).length,
    btns: [...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null).map(b=>b.textContent.trim().slice(0,12)),
    docW,
    scrollOverflow: document.documentElement.scrollWidth - docW,
    negCount: neg.length, negSample: neg.slice(0, 4),
    containers,
    smallBtns: smallBtns.length, smallBtnSample: smallBtns.slice(0, 5),
    smallText: smallText.length, smallTextSample: smallText.slice(0, 5),
    navH: navR ? Math.round(navR.height) : null,
    lastReachable,
    bigLetter: big ? { fs: bigC.fontSize, lh: bigC.lineHeight, overflow: bigC.overflow, boxH: Math.round(bigR.height) } : null
  };
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/opt/google/chrome/chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const out = {};
  for (const [w, h] of SIZES) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.goto(URL_, { waitUntil: 'load', timeout: 60000 });
    await sleep(2500);
    if (/manager\.html/.test(URL_)) {
      const code = process.env.MEASURE_CODE || 'HAMZA-2026';
      const pin = process.env.MEASURE_PIN || '123456';
      await page.evaluate((c, p2) => {
        const ins = [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null);
        const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
        if (ins[0]) set(ins[0], c); if (ins[1]) set(ins[1], p2);
        const b = [...document.querySelectorAll('button')].find(x => /دخول/.test(x.textContent || ''));
        if (b) b.click();
      }, code, pin);
      await sleep(2500);
      await page.evaluate(() => { const a = [...document.querySelectorAll('a,.m-tab')].find(x => /الدروس/.test(x.textContent || '')); if (a) a.click(); });
      await sleep(1500);
    }
    out[w] = await page.evaluate(probe);
  }
  await browser.close();
  const json = JSON.stringify(out, null, 1);
  console.log(json);
  if (OUT) require('fs').writeFileSync(path.resolve(OUT), json);
})();
