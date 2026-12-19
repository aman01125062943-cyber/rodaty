/* measure.js — قياس قبول على بيلد حقيقي.
   الاستخدام:
     node tools/measure.js <URL> [--out /tmp/m.json] [--lesson '#/dars/pre-letters/0']
   env: CHROME (مسار كروم) · PUPPETEER_PATH (مسار puppeteer-core) · MEASURE_CODE · MEASURE_PIN
   بيطبع JSON على stdout وبس. */
const fs = require('fs');
const path = require('path');

const URL_ = process.argv[2];
if (!URL_) { console.error('usage: node tools/measure.js <URL> [--out file] [--lesson hash]'); process.exit(2); }
let OUT = null, LESSON = null;
for (let i = 3; i < process.argv.length; i++) {
  if (process.argv[i] === '--out') OUT = process.argv[++i];
  else if (process.argv[i] === '--lesson') LESSON = process.argv[++i];
}

const CHROME = process.env.CHROME || '/opt/google/chrome/chrome';
const PUP = process.env.PUPPETEER_PATH || '/tmp/wardtest/node_modules/puppeteer-core';
if (!fs.existsSync(CHROME)) { console.error('CHROME مش موجود على المسار: ' + CHROME + ' — ظبط متغير البيئة CHROME'); process.exit(3); }
let puppeteer;
try { puppeteer = require(PUP); } catch (e) { console.error('puppeteer-core مش موجود على: ' + PUP + ' — ظبط PUPPETEER_PATH'); process.exit(3); }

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
    if (fs < 12) smallText.push({ t: e.textContent.trim().slice(0, 14), fs: fs, cls: String(e.className).slice(0, 18) });
  });

  /* الشريط: تطبيق الطفل (#tabs) أو اللوحة (.m-nav / nav) */
  const nav = document.getElementById('tabs') || document.querySelector('.m-nav') || document.querySelector('nav');
  const navR = nav ? nav.getBoundingClientRect() : null;

  /* المحتوى: #app أو .m-main */
  const main = document.getElementById('app') || document.querySelector('.m-main');
  let lastReachable = null, lastInfo = null;
  if (main) {
    const kids = [...main.querySelectorAll('*')].filter(e => e.offsetParent !== null && e.getBoundingClientRect().height > 0);
    const last = kids.length ? kids[kids.length - 1] : null;
    if (last) {
      const lr = last.getBoundingClientRect();
      const navTop = navR ? navR.top : window.innerHeight;
      const covered = lr.bottom > navTop + 1 && lr.bottom <= window.innerHeight;
      const cx = Math.max(0, Math.min(window.innerWidth - 1, Math.round(lr.left + lr.width / 2)));
      const cy = Math.max(0, Math.min(window.innerHeight - 1, Math.round(lr.bottom - 4)));
      const hit = document.elementFromPoint(cx, cy);
      const hitInside = !!(hit && (last === hit || last.contains(hit)));
      lastReachable = !covered && hitInside;
      lastInfo = { bottom: Math.round(lr.bottom), navTop: Math.round(navTop), covered, hitInside };
    }
  }

  /* الحرف الكبير في الدرس */
  const big = document.querySelector('.sa-ch');
  let bigLetter = null;
  if (big) {
    const c = getComputedStyle(big), r = big.getBoundingClientRect();
    const sp = big.querySelector('span');
    const sr = sp ? sp.getBoundingClientRect() : null;
    bigLetter = {
      fs: c.fontSize, lh: c.lineHeight, overflow: c.overflow,
      boxH: Math.round(r.height), boxW: Math.round(r.width),
      padTop: sr ? Math.round(sr.top - r.top) : null,
      padBottom: sr ? Math.round(r.bottom - sr.bottom) : null,
      inside: sr ? (sr.top >= r.top - 1 && sr.bottom <= r.bottom + 1) : null
    };
  }

  return {
    bodyLen: (document.body.innerText || '').length,
    docW,
    scrollOverflow: document.documentElement.scrollWidth - docW,
    negCount: neg.length, negSample: neg.slice(0, 4),
    containers,
    smallBtns: smallBtns.length, smallBtnSample: smallBtns.slice(0, 5),
    smallText: smallText.length, smallTextSample: smallText.slice(0, 5),
    navH: navR ? Math.round(navR.height) : null,
    lastReachable, lastInfo,
    bigLetter
  };
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const isManager = /manager\.html/.test(URL_);
  const out = {};
  for (const [w, h] of SIZES) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.goto(URL_, { waitUntil: 'load', timeout: 60000 });
    await sleep(2500);
    if (isManager && process.env.MEASURE_CODE) {
      await page.evaluate((c, p2) => {
        const ins = [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null);
        const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
        if (ins[0]) set(ins[0], c);
        if (ins[1]) set(ins[1], p2);
        const b = [...document.querySelectorAll('button')].find(x => /دخول/.test(x.textContent || ''));
        if (b) b.click();
      }, process.env.MEASURE_CODE, process.env.MEASURE_PIN || '');
      await sleep(2500);
    }
    if (LESSON) {
      /* عدّي شاشة الدخول كضيف واختار أول بروفايل لو ظهرت */
      await page.evaluate(() => {
        const skip = [...document.querySelectorAll('button')].find(b => /مش عندي كود/.test(b.textContent || ''));
        if (skip) skip.click();
      });
      await sleep(700);
      await page.evaluate(() => {
        const prof = [...document.querySelectorAll('button')].find(b => /^حمزة$/.test((b.textContent || '').trim()));
        if (prof) prof.click();
      });
      await sleep(1200);
      await page.evaluate(() => {
        const go = [...document.querySelectorAll('button')].find(b => /يلا نبدأ|ابدأ|كمّل|تمام/.test(b.textContent || ''));
        if (go) go.click();
      });
      await sleep(800);
      await page.evaluate(hash => { location.hash = hash; }, LESSON);
      await sleep(3200);
    }
    out[w] = await page.evaluate(probe);
  }
  await browser.close();
  const json = JSON.stringify(out, null, 1);
  console.log(json);
  if (OUT) fs.writeFileSync(path.resolve(OUT), json);
})().catch(e => { console.error(String(e && e.message || e)); process.exit(1); });
