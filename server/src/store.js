'use strict';
/* طبقة البيانات: نفس الجداول السبعة في manager-schema.sql.
   - production: Postgres (DATABASE_URL)
   - test: ذاكرة (نفس الواجهة) عشان الاختبارات تشتغل من غير داتابيز */
const crypto = require('crypto');
const { hashPassword } = require('./auth');

function uid() { return crypto.randomUUID(); }

function memoryStore() {
  const db = { users: [], nurseries: [], staff: [], classes: [], teachers: [], children: [], plan_items: [], results: [], homework: [], exams: [], events: [], lessons: [] };
  const api = {
    kind: 'memory',
    db,
    async findUserByEmail(email) { return db.users.find(u => u.email === email) || null; },
    async createUser({ email, password, name }) {
      const p = hashPassword(password);
      const u = { id: uid(), email, name: name || '', salt: p.salt, hash: p.hash };
      db.users.push(u); return u;
    },
    async nursery(id) { return db.nurseries.find(n => n.id === id) || null; },
    async createNursery({ name, code }) { const n = { id: uid(), name, code }; db.nurseries.push(n); return n; },
    async staffOf(userId) { return db.staff.filter(s => s.user_id === userId); },
    async addStaff(row) { const r = Object.assign({ id: uid() }, row); db.staff.push(r); return r; },
    async nurseryByCode(code) { return db.nurseries.find(n => n.code === code) || null; },
    async staffOfNursery(nurseryId) { return db.staff.filter(s => s.nursery_id === nurseryId); },
    async staffById(id) { return db.staff.find(s => s.id === id) || null; },
    async setStaffPin(id, pinHash) {
      const s = db.staff.find(x => x.id === id);
      if (!s) return null;
      s.pin_hash = pinHash; return s;
    },
    async classes(nurseryId) { return db.classes.filter(c => c.nursery_id === nurseryId); },
    async createClass({ nursery_id, name, level }) {
      if (db.classes.some(c => c.nursery_id === nursery_id && c.name === name)) throw Object.assign(new Error('duplicate'), { code: 'DUP' });
      const c = { id: uid(), nursery_id, name, level: level || 'pre' }; db.classes.push(c); return c;
    },
    async childrenOfClass(classId) { return db.children.filter(c => c.class_id === classId); },
    async child(id) { return db.children.find(c => c.id === id) || null; },
    async childByCode(code) { return db.children.find(c => c.code === code) || null; },
    async createChild(row) { const c = Object.assign({ id: uid(), code: 'CH-' + uid().slice(0, 6).toUpperCase() }, row); db.children.push(c); return c; },
    async plan(nurseryId, filter) {
      return db.plan_items.filter(p => p.nursery_id === nurseryId &&
        (!filter.level || p.level === filter.level) &&
        (!filter.subject || p.subject === filter.subject) &&
        (!filter.book || p.book === filter.book))
        .sort((a, b) => a.position - b.position);
    },
    async planItem(id) { return db.plan_items.find(p => p.id === id) || null; },
    async upsertPlanItem(row) {
      const ex = db.plan_items.find(p => p.nursery_id === row.nursery_id && p.level === row.level &&
        p.subject === row.subject && p.book === row.book && p.idx === row.idx);
      if (ex) { Object.assign(ex, row); return ex; }
      const r = Object.assign({ id: uid(), hidden: false, position: 0 }, row); db.plan_items.push(r); return r;
    },
    async results(filter) {
      return db.results.filter(r => (!filter.class_id || r.class_id === filter.class_id) &&
        (!filter.child_id || r.child_id === filter.child_id) &&
        (!filter.subject || r.subject === filter.subject));
    },
    async addResult(row) { const r = Object.assign({ id: uid(), at: new Date().toISOString(), kind: 'exam' }, row); db.results.push(r); return r; },
    async homework(nurseryId, day, classId) {
      return db.homework.filter(h => h.nursery_id === nurseryId && h.day === day && (!classId || h.class_id === classId));
    },
    async setHomework(row) {
      const ex = db.homework.find(h => h.class_id === row.class_id && h.day === row.day && h.subject === row.subject);
      if (ex) { Object.assign(ex, row); return ex; }
      const r = Object.assign({ id: uid(), created_at: new Date().toISOString() }, row); db.homework.push(r); return r;
    },
    /* ---------- الدروس (المرحلة أ) ---------- */
    async lessons(nurseryId, f) {
      f = f || {};
      return db.lessons.filter(l => (l.nursery_id === null || l.nursery_id === nurseryId) &&
        (!f.level || l.level === f.level) && (!f.subject || l.subject === f.subject) && (!f.book || l.book === f.book));
    },
    async lesson(id) { return db.lessons.find(l => l.id === id) || null; },
    async addLesson(row) {
      const r = Object.assign({ id: uid(), title: '', body: {}, hidden: false, position: 0 }, row);
      db.lessons.push(r); return r;
    },
    async updateLesson(id, patch) {
      const l = db.lessons.find(x => x.id === id);
      if (!l) return null;
      Object.keys(patch).forEach(k => { if (patch[k] !== undefined) l[k] = patch[k]; });
      l.updated_at = new Date().toISOString();
      return l;
    },
    async deleteLesson(id) {
      const i = db.lessons.findIndex(x => x.id === id);
      if (i < 0) return false;
      db.lessons.splice(i, 1); return true;
    },
    async exams(nurseryId) { return db.exams.filter(e => e.nursery_id === nurseryId).sort((a,b)=>a.day<b.day?-1:1); },
    async addExam(row) { const r = Object.assign({ id: uid() }, row); db.exams.push(r); return r; },
    async events(nurseryId) { return db.events.filter(e => e.nursery_id === nurseryId).sort((a,b)=>a.day<b.day?-1:1); },
    async addEvent(row) { const r = Object.assign({ id: uid() }, row); db.events.push(r); return r; }
  };
  return api;
}

function pgStore(pool) {
  const q = (sql, args) => pool.query(sql, args).then(r => r.rows);
  return {
    kind: 'pg', pool,
    findUserByEmail: (email) => q('select * from users where email=$1', [email]).then(r => r[0] || null),
    createUser: async ({ email, password, name }) => {
      const p = hashPassword(password);
      return q('insert into users(email,name,salt,hash) values($1,$2,$3,$4) returning *', [email, name || '', p.salt, p.hash]).then(r => r[0]);
    },
    nursery: (id) => q('select * from nurseries where id=$1', [id]).then(r => r[0] || null),
    createNursery: ({ name, code }) => q('insert into nurseries(name,code) values($1,$2) returning *', [name, code]).then(r => r[0]),
    staffOf: (userId) => q('select * from staff where user_id=$1', [userId]),
    addStaff: (row) => q('insert into staff(user_id,nursery_id,role,class_id,name) values($1,$2,$3,$4,$5) returning *',
      [row.user_id, row.nursery_id, row.role, row.class_id || null, row.name || '']).then(r => r[0]),
    nurseryByCode: (code) => q('select * from nurseries where code=$1', [code]).then(r => r[0] || null),
    staffOfNursery: (nurseryId) => q('select * from staff where nursery_id=$1', [nurseryId]),
    staffById: (id) => q('select * from staff where id=$1', [id]).then(r => r[0] || null),
    setStaffPin: (id, pinHash) => q('update staff set pin_hash=$2 where id=$1 returning *', [id, pinHash]).then(r => r[0] || null),
    classes: (nurseryId) => q('select * from classes where nursery_id=$1 order by name', [nurseryId]),
    createClass: ({ nursery_id, name, level }) => q('insert into classes(nursery_id,name,level) values($1,$2,$3) returning *', [nursery_id, name, level || 'pre']).then(r => r[0]),
    childrenOfClass: (classId) => q('select * from children where class_id=$1 order by name', [classId]),
    child: (id) => q('select * from children where id=$1', [id]).then(r => r[0] || null),
    childByCode: (code) => q('select * from children where code=$1', [code]).then(r => r[0] || null),
    createChild: (row) => q('insert into children(nursery_id,class_id,name,level,code) values($1,$2,$3,$4,$5) returning *',
      [row.nursery_id, row.class_id, row.name, row.level || 'pre', 'CH-' + crypto.randomUUID().slice(0, 6).toUpperCase()]).then(r => r[0]),
    plan: (nurseryId, f) => q('select * from plan_items where nursery_id=$1 and ($2::text is null or level=$2) and ($3::text is null or subject=$3) order by position, idx',
      [nurseryId, f.level || null, f.subject || null]),
    planItem: (id) => q('select * from plan_items where id=$1', [id]).then(r => r[0] || null),
    upsertPlanItem: (row) => q(`insert into plan_items(nursery_id,level,subject,book,idx,title,position,hidden)
      values($1,$2,$3,$4,$5,$6,$7,$8)
      on conflict (nursery_id,level,subject,book,idx) do update set title=excluded.title, position=excluded.position, hidden=excluded.hidden
      returning *`, [row.nursery_id, row.level, row.subject, row.book, row.idx, row.title || '', row.position || 0, !!row.hidden]).then(r => r[0]),
    results: (f) => q('select * from results where ($1::uuid is null or class_id=$1) and ($2::uuid is null or child_id=$2) order by at desc',
      [f.class_id || null, f.child_id || null]),
    addResult: (row) => q('insert into results(nursery_id,class_id,child_id,subject,kind,score,total) values($1,$2,$3,$4,$5,$6,$7) returning *',
      [row.nursery_id, row.class_id, row.child_id, row.subject, row.kind || 'exam', row.score, row.total]).then(r => r[0]),
    homework: (nurseryId, day, classId) => q('select * from homework where nursery_id=$1 and day=$2 and ($3::uuid is null or class_id=$3) order by class_id, subject',
      [nurseryId, day, classId || null]),
    setHomework: (row) => q(`insert into homework(nursery_id,class_id,day,subject,body,book) values($1,$2,$3,$4,$5,$6)
      on conflict (class_id,day,subject) do update set body=excluded.body, book=excluded.book returning *`,
      [row.nursery_id, row.class_id, row.day, row.subject, row.body || '', row.book || null]).then(r => r[0]),
    exams: (nurseryId) => q('select * from exams where nursery_id=$1 order by day, level, subject', [nurseryId]),
    addExam: (row) => q('insert into exams(nursery_id,day,subject,level,note) values($1,$2,$3,$4,$5) returning *',
      [row.nursery_id, row.day, row.subject, row.level, row.note || null]).then(r => r[0]),
    lessons: (nurseryId, f) => q(`select * from lessons where (nursery_id is null or nursery_id=$1)
      and ($2::text is null or level=$2) and ($3::text is null or subject=$3) and ($4::text is null or book=$4)
      order by level, subject, book, idx`, [nurseryId, f.level || null, f.subject || null, f.book || null]),
    lesson: (id) => q('select * from lessons where id=$1', [id]).then(r => r[0] || null),
    addLesson: (row) => q(`insert into lessons(nursery_id,level,subject,book,idx,title,body,hidden,position)
      values($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) returning *`,
      [row.nursery_id, row.level, row.subject, row.book, row.idx, row.title || '',
        JSON.stringify(row.body || {}), !!row.hidden, row.position || 0]).then(r => r[0]),
    updateLesson: (id, patch) => q(`update lessons set title=coalesce($2,title), body=coalesce($3::jsonb,body),
      hidden=coalesce($4,hidden), idx=coalesce($5,idx), position=coalesce($6,position), updated_at=now()
      where id=$1 returning *`,
      [id, patch.title === undefined ? null : patch.title,
        patch.body === undefined ? null : JSON.stringify(patch.body),
        patch.hidden === undefined ? null : !!patch.hidden,
        patch.idx === undefined ? null : patch.idx,
        patch.position === undefined ? null : patch.position]).then(r => r[0] || null),
    deleteLesson: (id) => q('delete from lessons where id=$1 returning id', [id]).then(r => r.length > 0),
    events: (nurseryId) => q('select * from events where nursery_id=$1 order by day', [nurseryId]),
    addEvent: (row) => q('insert into events(nursery_id,day,level,title) values($1,$2,$3,$4) returning *',
      [row.nursery_id, row.day, row.level || null, row.title]).then(r => r[0])
  };
}

module.exports = { memoryStore, pgStore, uid };
