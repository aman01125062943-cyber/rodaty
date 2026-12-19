'use strict';
/* توكن موقّع بـHMAC + هاش كلمة سر بـscrypt — من غير مكتبات زيادة. */
const crypto = require('crypto');

const SECRET = process.env.AUTH_SECRET || 'dev-secret-change-me';

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64url(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Buffer.from(s, 'base64');
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(password), s, 64).toString('hex');
  return { salt: s, hash: h };
}
function checkPassword(password, salt, hash) {
  const h = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(hash, 'hex'));
}

function sign(payload, ttlSeconds) {
  const body = Object.assign({}, payload, { exp: Math.floor(Date.now() / 1000) + (ttlSeconds || 60 * 60 * 12) });
  const data = b64url(JSON.stringify(body));
  const mac = b64url(crypto.createHmac('sha256', SECRET).update(data).digest());
  return data + '.' + mac;
}
function verify(token) {
  if (!token || token.indexOf('.') < 0) return null;
  const [data, mac] = token.split('.');
  const want = b64url(crypto.createHmac('sha256', SECRET).update(data).digest());
  if (mac !== want) return null;
  let body;
  try { body = JSON.parse(unb64url(data).toString('utf8')); } catch (e) { return null; }
  if (!body.exp || body.exp < Math.floor(Date.now() / 1000)) return null;
  return body;
}

module.exports = { hashPassword, checkPassword, sign, verify };
