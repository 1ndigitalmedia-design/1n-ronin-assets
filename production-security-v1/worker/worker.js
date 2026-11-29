/**
 * 1N Production Asset Gateway V1.1 — Cloudflare Worker (R2 arkası)
 * Bucket binding: ASSETS_BUCKET  ·  Public R2 erişimi KAPALI; erişim yalnız bu Worker'dan.
 *
 * Yol şeması:
 *   GET /<sürüm>/<yol>                    → R2 anahtarı: <sürüm>/<yol>
 *   GET /<sürüm>/<40hex-sha>/<yol>        → R2 anahtarı: <sürüm>/<yol>   (opsiyonel SHA segmenti atlanır)
 * Sürümler: v1 (Production), rollback-v22 (ham V2.2 geri dönüş).
 * Neden SHA atlama: sayfa JS'lerinin bir kısmı adresi `CDN + "<sha>/yol"` biçiminde kurar; bu
 * yüzden istek yoluna sha girebilir. Gateway sha'yı yok sayarak aynı nesneye çözer.
 */
const VERSIONS = new Set(['v1', 'rollback-v22']);
const SHA = /^[0-9a-f]{7,40}$/;
const MIME = {
  js:'application/javascript; charset=utf-8', mjs:'application/javascript; charset=utf-8',
  css:'text/css; charset=utf-8', json:'application/json; charset=utf-8',
  webp:'image/webp', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', gif:'image/gif', svg:'image/svg+xml',
  mp4:'video/mp4', webm:'video/webm', bin:'application/octet-stream',
  woff2:'font/woff2', woff:'font/woff', ttf:'font/ttf', ico:'image/x-icon', html:'text/html; charset=utf-8', txt:'text/plain; charset=utf-8'
};
const ALLOW_ORIGIN = /^https:\/\/(www\.)?reklam1n\.com$/;   // gerekirse genişletin
const IMMUTABLE = 'public, max-age=31536000, immutable';     // sürümlü/değişmez adresler

function corsHeaders(origin) {
  const h = new Headers();
  if (origin && ALLOW_ORIGIN.test(origin)) h.set('Access-Control-Allow-Origin', origin);
  else h.set('Access-Control-Allow-Origin', '*');           // statik, kimliksiz varlıklar; dilerseniz sıkılaştırın
  h.set('Vary', 'Origin');
  h.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  h.set('Access-Control-Allow-Headers', 'Range, If-None-Match, If-Range');
  h.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, ETag, Accept-Ranges');
  h.set('Access-Control-Max-Age', '86400');
  return h;
}
function ext(key){ const i = key.lastIndexOf('.'); return i<0 ? '' : key.slice(i+1).toLowerCase(); }

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders(origin) });

    const url = new URL(request.url);
    let segs = url.pathname.replace(/^\/+/, '').split('/');
    const version = segs[0];
    if (!VERSIONS.has(version)) return new Response('Not Found', { status: 404, headers: corsHeaders(origin) });
    let rest = segs.slice(1);
    if (rest.length && SHA.test(rest[0])) rest = rest.slice(1);   // opsiyonel <sha>/ atla
    const key = version + '/' + rest.join('/');
    if (!rest.length || key.includes('..')) return new Response('Not Found', { status: 404, headers: corsHeaders(origin) });

    // Edge cache: anahtar normalize edildikten SONRA (sha'lı/sha'sız aynı cache)
    const cache = caches.default;
    const cacheKey = new Request(url.origin + '/' + key, request);
    let cached = await cache.match(cacheKey);
    const range = request.headers.get('Range');
    if (cached && !range) return cached;

    const inm = request.headers.get('If-None-Match');
    const obj = await env.ASSETS_BUCKET.get(key, range ? { range: request.headers, onlyIf: request.headers } : { onlyIf: request.headers });
    if (obj === null) return new Response('Not Found: ' + key, { status: 404, headers: corsHeaders(origin) });

    const headers = corsHeaders(origin);
    obj.writeHttpMetadata(headers);                 // content-type (varsa) + cache metadata
    if (!headers.get('Content-Type')) headers.set('Content-Type', MIME[ext(key)] || 'application/octet-stream');
    headers.set('Cache-Control', IMMUTABLE);
    headers.set('Accept-Ranges', 'bytes');
    if (obj.httpEtag) headers.set('ETag', obj.httpEtag);

    // 304
    if (inm && obj.httpEtag && inm === obj.httpEtag)
      return new Response(null, { status: 304, headers });

    // Range (byte-serve: .bin / .mp4)
    if (obj.range && obj.size != null) {
      const start = obj.range.offset || 0;
      const end = (obj.range.length != null) ? start + obj.range.length - 1 : obj.size - 1;
      headers.set('Content-Range', `bytes ${start}-${end}/${obj.size}`);
      return new Response(obj.body, { status: 206, headers });
    }

    const resp = new Response(request.method === 'HEAD' ? null : obj.body, { status: 200, headers });
    if (!range && request.method === 'GET') ctx.waitUntil(cache.put(cacheKey, resp.clone()));
    return resp;
  }
};
