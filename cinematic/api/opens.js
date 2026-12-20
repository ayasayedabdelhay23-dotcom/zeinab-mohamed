'use strict';
// Private numbers for the invitation. Password required on every call.
const STORE_ID = 'pPq9wLIqXDHfpivV';
const API = 'https://blob.vercel-storage.com/';
const crypto = require('crypto');

function eq(a, b) {
  const A = Buffer.from(String(a || ''));
  const B = Buffer.from(String(b || ''));
  if (A.length !== B.length || A.length === 0) return false;
  try { return crypto.timingSafeEqual(A, B); } catch (e) { return false; }
}

async function listAll(token) {
  let cursor = null, out = [], guard = 0;
  do {
    const u = API + '?prefix=o%2F&limit=1000' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
    const r = await fetch(u, { headers: { authorization: 'Bearer ' + token, 'x-vercel-blob-store-id': STORE_ID, 'x-api-version': '13' } });
    if (!r.ok) throw new Error('list ' + r.status);
    const j = await r.json();
    out = out.concat(j.blobs || []);
    cursor = j.hasMore ? j.cursor : null;
    guard++;
  } while (cursor && guard < 12);
  return out;
}

function parse(p) {
  const base = String(p || '').replace(/^o\//, '').replace(/\.json$/, '');
  const parts = base.split('__');
  const stamp = parts[0] || '';
  let iso = '';
  const m = stamp.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(\d{3})Z/);
  if (m) iso = m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':' + m[6] + '.' + m[7] + 'Z';
  const g = function (i) { return String(parts[i] || '').replace(/_/g, ' ').trim(); };
  return { at: iso, city: g(1), country: g(2), region: g(3), device: g(4), model: g(5), browser: g(6), os: g(7), source: g(8), key: base };
}

function cairoDayKey(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST' && req.method !== 'GET') { res.status(405).json({ ok: false }); return; }
  const pass = req.method === 'POST' ? (req.body && req.body.pass) : (req.query && req.query.pass);
  const expected = process.env.DASH_PASS || '';
  if (!expected || !pass || !eq(pass, expected)) {
    await new Promise(function (r) { setTimeout(r, 400); });
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }
  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    const blobs = await listAll(token);
    const rows = blobs.map(function (b) { return parse(b.pathname); }).sort(function (a, b) { return a.key < b.key ? 1 : -1; });
    const today = cairoDayKey(new Date());
    let todayCount = 0;
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].at && cairoDayKey(new Date(rows[i].at)) === today) todayCount++;
    }
    res.status(200).json({ ok: true, total: rows.length, today: todayCount, last: rows[0] || null, rows: rows.slice(0, 200), now: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'list_failed' });
  }
};
