'use strict';
// Records one open of the invitation. Never throws, never slows the page.
const STORE_ID = 'pPq9wLIqXDHfpivV';
const API = 'https://blob.vercel-storage.com/';

function dec(v) { if (!v) return ''; try { return decodeURIComponent(String(v)); } catch (e) { return String(v); } }
function clean(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/__/g, '_').trim();
  s = s.replace(/[^\p{L}\p{N} ._+-]/gu, '').replace(/\s+/g, '_');
  return s.slice(0, max || 40);
}
function rand() { return Math.random().toString(36).slice(2, 8); }

function parseUA(ua) {
  let type = 'desktop';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) type = 'tablet';
  else if (/Mobi|Android.*Mobile|iPhone|iPod|Windows Phone/i.test(ua)) type = 'mobile';

  let model = '';
  let m = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/|\)|;)/i);
  if (m) model = m[1].trim();
  if (!model) { m = ua.match(/\((iPhone|iPad|iPod)[^)]*\)/i); if (m) model = m[1]; }
  if (!model && /Windows NT/i.test(ua)) model = 'Windows PC';
  if (!model && /Macintosh/i.test(ua)) model = 'Mac';
  if (!model && /Linux/i.test(ua)) model = 'Linux PC';
  model = model.replace(/^(wv|K|Build\/.*)$/i, '').trim();

  let browser = '';
  const b = [
    [/Edg(?:A|iOS)?\/(\d+)/, 'Edge'],
    [/OPR\/(\d+)/, 'Opera'],
    [/SamsungBrowser\/(\d+)/, 'Samsung Internet'],
    [/Firefox\/(\d+)/, 'Firefox'],
    [/FxiOS\/(\d+)/, 'Firefox'],
    [/CriOS\/(\d+)/, 'Chrome'],
    [/Chrome\/(\d+)/, 'Chrome'],
    [/Version\/(\d+)[.\d]*.*Safari/, 'Safari'],
    [/Safari\/(\d+)/, 'Safari']
  ];
  for (let i = 0; i < b.length; i++) { const mm = ua.match(b[i][0]); if (mm) { browser = b[i][1] + ' ' + mm[1]; break; } }

  let os = '';
  m = ua.match(/Android ([\d.]+)/); if (m) os = 'Android ' + m[1];
  if (!os) { m = ua.match(/(?:iPhone|iPad).*?OS ([\d_]+)/); if (m) os = 'iOS ' + m[1].replace(/_/g, '.'); }
  if (!os && /Windows NT 10/.test(ua)) os = 'Windows';
  if (!os && /Windows NT/.test(ua)) os = 'Windows';
  if (!os && /Mac OS X/.test(ua)) os = 'macOS';
  if (!os && /Linux/.test(ua)) os = 'Linux';
  return { type: type, model: model, browser: browser, os: os };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  try {
    const h = req.headers || {};
    const ua = String(h['user-agent'] || '');
    if (!ua || /bot|crawl|spider|slurp|headless|monitor|preview|curl|wget|python-requests|axios|facebookexternalhit|whatsapp\/|telegrambot|bingbot|googlebot|vercel-screenshot/i.test(ua)) {
      res.status(204).end(); return;
    }
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    if (!body || typeof body !== 'object') body = {};
    const ref = String(body.r || '').slice(0, 300);
    let src = '';
    try { src = ref ? new URL(ref).hostname.replace(/^www\./, '') : ''; } catch (e) { src = ''; }

    const ts = new Date().toISOString();
    const compact = ts.replace(/[-:]/g, '').replace('.', '');
    const dev = parseUA(ua);
    const city = dec(h['x-vercel-ip-city']);
    const country = dec(h['x-vercel-ip-country']);
    const region = dec(h['x-vercel-ip-country-region']);

    const pathname = 'o/' + [compact + '_' + rand(), clean(city), clean(country, 8), clean(region, 24), clean(dev.type, 10), clean(dev.model), clean(dev.browser, 24), clean(dev.os, 18), clean(src, 40)].join('__') + '.json';
    const record = { ts: ts, city: city, country: country, region: region, device: dev.type, model: dev.model, browser: dev.browser, os: dev.os, source: src };

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) { res.status(204).end(); return; }
    await fetch(API + '?pathname=' + encodeURIComponent(pathname), {
      method: 'PUT',
      headers: {
        authorization: 'Bearer ' + token,
        'x-vercel-blob-store-id': STORE_ID,
        'x-api-version': '13',
        'x-vercel-blob-access': 'private',
        'x-content-type': 'application/json',
        'x-add-random-suffix': '0'
      },
      body: JSON.stringify(record)
    });
    res.status(204).end();
  } catch (e) {
    res.status(204).end();
  }
};
