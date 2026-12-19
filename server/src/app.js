'use strict';
/* API لوحة الحضانة — الصلاحيات بتتحقق هنا في السيرفر، مش في الشاشة. */
const express = require('express');
const { checkPassword, sign, verify } = require('./auth');

function forbidden(res, why) { return res.status(403).json({ error: 'forbidden', why: why || null }); }

function makeApp(store) {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  /* ---------- فحص الصحة: من غير توكن ---------- */
  app.get('/api/health', (req, res) => res.json({ ok: true }));

  /* ---------- المصادقة ---------- */
  function auth(req, res, next) {
    const h = req.headers.authorization || '';
    const t = h.startsWith('Bearer ') ? h.slice(7) : '';
    const p = verify(t);
    if (!p) return res.status(401).json({ error: 'unauthorized' });
    req.me = p;
    next();
  }
  function requireRole(...roles) {
    return (req, res, next) => (roles.includes(req.me.role) ? next() : forbidden(res, 'role:' + req.me.role));
  }

  app.post('/api/login', async (req, res) => {
    const { email, password } = req.body || {};
    const u = await store.findUserByEmail(String(email || '').toLowerCase());
    if (!u || !checkPassword(password || '', u.salt, u.hash)) return res.status(401).json({ error: 'bad_credentials' });
    const staff = await store.staffOf(u.id);
    const s = staff[0];
    if (!s) return forbidden(res, 'no_staff');
    return res.json({
      token: sign({ sub: u.id, role: s.role, nursery: s.nursery_id, class: s.class_id || null, name: s.name || u.name }),
      role: s.role, nursery: s.nursery_id, class_id: s.class_id || null
    });
  });

  /* ولي الأمر: يدخل بكود الطفل — مفيش حساب، ومفيش وصول لغير ولاده */
  app.post('/api/parent/login', async (req, res) => {
    const code = String((req.body || {}).code || '').trim().toUpperCase();
    const child = await store.childByCode(code);
    if (!child) return res.status(401).json({ error: 'bad_code' });
    return res.json({ token: sign({ sub: child.id, role: 'parent', nursery: child.nursery_id, child: child.id }) });
  });

  app.get('/api/me', auth, (req, res) => res.json({ me: req.me }));

  /* ---------- القاعات ---------- */
  app.get('/api/classes', auth, async (req, res) => {
    const all = await store.classes(req.me.nursery);
    if (req.me.role === 'manager') return res.json({ classes: all });
    if (req.me.role === 'teacher') return res.json({ classes: all.filter(c => c.id === req.me.class) });
    return forbidden(res);
  });

  /* القاعة بالتفصيل — معلمة على قاعة تانية = 403 */
  app.get('/api/classes/:id', auth, async (req, res) => {
    const c = (await store.classes(req.me.nursery)).find(x => x.id === req.params.id);
    if (!c) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && req.me.class !== c.id) return forbidden(res, 'other_class');
    if (req.me.role === 'parent') return forbidden(res, 'parent_no_class');
    return res.json({ class: c, children: await store.childrenOfClass(c.id) });
  });

  app.post('/api/classes', auth, requireRole('manager'), async (req, res) => {
    const { name, level } = req.body || {};
    if (!name || String(name).length > 40) return res.status(400).json({ error: 'bad_name' });
    try {
      const c = await store.createClass({ nursery_id: req.me.nursery, name: String(name), level });
      return res.status(201).json({ class: c });
    } catch (e) {
      if (e.code === 'DUP') return res.status(409).json({ error: 'duplicate_name' });
      throw e;
    }
  });

  /* ---------- الأطفال ---------- */
  app.post('/api/children', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const { class_id, name, level } = req.body || {};
    if (req.me.role === 'teacher' && class_id !== req.me.class) return forbidden(res, 'other_class');
    if (!name || String(name).length > 40) return res.status(400).json({ error: 'bad_name' });
    const c = await store.createChild({ nursery_id: req.me.nursery, class_id, name: String(name), level });
    return res.status(201).json({ child: c });
  });

  app.get('/api/children/:id', auth, async (req, res) => {
    const c = await store.child(req.params.id);
    if (!c || c.nursery_id !== req.me.nursery) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && c.class_id !== req.me.class) return forbidden(res, 'other_class');
    if (req.me.role === 'parent' && c.id !== req.me.child) return forbidden(res, 'other_child');
    return res.json({ child: c, results: await store.results({ child_id: c.id }) });
  });

  /* ---------- خطة الدروس ---------- */
  app.get('/api/plan', auth, async (req, res) => {
    if (req.me.role === 'parent') return forbidden(res);
    const items = await store.plan(req.me.nursery, { level: req.query.level, subject: req.query.subject });
    return res.json({ items });
  });

  app.put('/api/plan', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (!b.level || !b.subject || !b.book || typeof b.idx !== 'number') return res.status(400).json({ error: 'bad_item' });
    const row = await store.upsertPlanItem({
      nursery_id: req.me.nursery, level: b.level, subject: b.subject, book: b.book,
      idx: b.idx, title: b.title, position: b.position || 0, hidden: !!b.hidden
    });
    return res.json({ item: row });
  });

  /* ---------- النتائج ---------- */
  app.get('/api/results', auth, async (req, res) => {
    const f = {};
    if (req.me.role === 'parent') f.child_id = req.me.child;
    else if (req.me.role === 'teacher') f.class_id = req.me.class;
    else if (req.query.class_id) f.class_id = req.query.class_id;
    if (req.query.child_id) {
      if (req.me.role === 'parent' && req.query.child_id !== req.me.child) return forbidden(res, 'other_child');
      if (req.me.role === 'teacher') {
        const c = await store.child(req.query.child_id);
        if (!c || c.class_id !== req.me.class) return forbidden(res, 'other_class');
      }
      f.child_id = req.query.child_id;
    }
    return res.json({ results: await store.results(f) });
  });

  app.post('/api/results', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const b = req.body || {};
    const child = await store.child(b.child_id);
    if (!child) return res.status(404).json({ error: 'not_found' });
    if (req.me.role === 'teacher' && child.class_id !== req.me.class) return forbidden(res, 'other_class');
    if (!['ar', 'ma', 'en', 're'].includes(b.subject)) return res.status(400).json({ error: 'bad_subject' });
    const r = await store.addResult({
      nursery_id: req.me.nursery, class_id: child.class_id, child_id: child.id,
      subject: b.subject, kind: b.kind || 'exam', score: Math.max(0, +b.score || 0), total: Math.max(0, +b.total || 0)
    });
    return res.status(201).json({ result: r });
  });

  /* ---------- الواجب اليومي + رسالة الأهل ---------- */
  const SUBJ = { ar: 'لغة عربية', ma: 'حساب', en: 'لغة إنجليزية', re: 'تربية دينية إسلامية' };
  const SUBJ_ORDER = ['ar', 'ma', 'en', 're'];

  app.get('/api/homework', auth, async (req, res) => {
    const day = String(req.query.day || new Date().toISOString().slice(0, 10));
    if (req.me.role === 'parent') {
      const c = await store.child(req.me.child);
      if (!c) return res.status(404).json({ error: 'not_found' });
      return res.json({ day, items: await store.homework(req.me.nursery, day, c.class_id) });
    }
    if (req.me.role === 'teacher') return res.json({ day, items: await store.homework(req.me.nursery, day, req.me.class) });
    return res.json({ day, items: await store.homework(req.me.nursery, day, req.query.class_id || null) });
  });

  app.put('/api/homework', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const b = req.body || {};
    const day = String(b.day || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return res.status(400).json({ error: 'bad_day' });
    if (!SUBJ_ORDER.includes(b.subject)) return res.status(400).json({ error: 'bad_subject' });
    const classId = b.class_id;
    if (req.me.role === 'teacher' && classId !== req.me.class) return forbidden(res, 'other_class');
    const cls = (await store.classes(req.me.nursery)).find(c => c.id === classId);
    if (!cls) return res.status(404).json({ error: 'no_class' });
    const row = await store.setHomework({
      nursery_id: req.me.nursery, class_id: classId, day, subject: b.subject,
      body: String(b.body || ''), book: b.book ? String(b.book) : null
    });
    return res.json({ item: row });
  });

  /* رسالة الأهل: نص جاهز للنسخ على واتساب — بيتولد من البيانات، مش مكتوب بالإيد */
  app.get('/api/homework/message', auth, requireRole('manager', 'teacher'), async (req, res) => {
    const day = String(req.query.day || new Date().toISOString().slice(0, 10));
    const classes = (await store.classes(req.me.nursery))
      .filter(c => req.me.role === 'manager' || c.id === req.me.class)
      .sort((a, b) => String(a.name).localeCompare(String(b.name), 'en'));
    const items = await store.homework(req.me.nursery, day, req.me.role === 'teacher' ? req.me.class : null);
    const only = req.query.class_id || null;
    const parts = [];
    const HEAD = 'واجب يوم ' + day;
    parts.push(HEAD);
    classes.forEach(c => {
      if (only && c.id !== only) return;
      const mine = items.filter(h => h.class_id === c.id);
      if (!mine.length) return;
      parts.push('');
      parts.push('قاعة ' + c.name + ':');
      SUBJ_ORDER.forEach(su => {
        const h = mine.find(x => x.subject === su);
        if (!h || !String(h.body || '').trim()) return;
        parts.push('• ' + SUBJ[su] + ': ' + String(h.body).trim() + (h.book ? ' — ' + h.book : ''));
      });
    });
    const text = parts.length > 1 ? parts.join('\n') : (HEAD + '\n' + 'مفيش واجب مسجّل');
    return res.json({ day, text, per_class: classes.map(c => ({ class_id: c.id, name: c.name })) });
  });

  /* ---------- الامتحانات والمناسبات ---------- */
  app.get('/api/exams', auth, async (req, res) => res.json({ exams: await store.exams(req.me.nursery) }));
  app.post('/api/exams', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.day || ''))) return res.status(400).json({ error: 'bad_day' });
    if (!SUBJ_ORDER.includes(b.subject)) return res.status(400).json({ error: 'bad_subject' });
    if (!['pre', 'kg1', 'kg2'].includes(b.level)) return res.status(400).json({ error: 'bad_level' });
    return res.status(201).json({ exam: await store.addExam({ nursery_id: req.me.nursery, day: b.day, subject: b.subject, level: b.level, note: b.note }) });
  });

  app.get('/api/events', auth, async (req, res) => res.json({ events: await store.events(req.me.nursery) }));
  app.post('/api/events', auth, requireRole('manager'), async (req, res) => {
    const b = req.body || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.day || '')) || !b.title) return res.status(400).json({ error: 'bad_event' });
    return res.status(201).json({ event: await store.addEvent({ nursery_id: req.me.nursery, day: b.day, level: b.level || null, title: String(b.title) }) });
  });

  app.use((err, req, res, next) => { res.status(500).json({ error: 'server', detail: String(err && err.message) }); });
  return app;
}

module.exports = { makeApp };
