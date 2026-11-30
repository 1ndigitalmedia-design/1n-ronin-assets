/**
 * 1N Production Asset Gateway V1.2.2 FINAL — Cloudflare Worker (R2 arkası)
 * Doğrudan Cloudflare "Edit code" alanına yapıştırılabilir tek dosya.
 *
 * Binding (Settings → Variables):  R2 bucket binding: ASSETS_BUCKET → 1n-production-assets
 * Değişken (opsiyonel):            ROLLBACK_ENABLED = "1"   (yalnız geri dönüş aktivasyonunda; kaldırılınca erişim tamamen kapanır)
 *                                  ALLOW_ORIGIN     = "https://www.reklam1n.com,https://reklam1n.com" (opsiyonel CORS kısıtlama)
 *
 * Yol şeması:
 *   GET /                          → sürüm banner'ı (düz metin)
 *   GET /v1|/v2/<yol>              → R2 anahtarı <sürüm>/<yol>  (v2 = görsel regresyon düzeltmesi)
 *   GET /v1/<7-40hex-sha>/<yol>    → R2 anahtarı v1/<yol>   (sha normalize + manifest allowlist ile doğrulanır)
 *   GET /rollback-v22/<yol>        → yalnız ROLLBACK_ENABLED="1" iken; no-store, edge cache'e YAZILMAZ
 *
 * V1.2.1 düzeltmeleri:
 *  - FAIL-CLOSED manifest: manifest.json yok/okunamaz/geçersizse (manifest.json'un kendisi hariç) TÜM erişim reddedilir.
 *  - rollback-v22: Cache-Control: no-store + edge cache bypass → ROLLBACK_ENABLED kaldırılınca yeni istekler tamamen kapanır.
 */
const BANNER = '1N DIGITAL MEDIA | Production Asset Gateway V1.2.2';
const VERSIONS = { 'v1': { immutable: true }, 'v2': { immutable: true }, 'rollback-v22': { immutable: false, rollback: true } };
const SHA = /^[0-9a-f]{7,40}$/;
const ALLOWED_EXT = new Set(['js','mjs','css','json','webp','png','jpg','jpeg','gif','svg','mp4','webm','bin','woff2','woff','ttf','ico','txt']);
const MIME = {
  js:'application/javascript; charset=utf-8', mjs:'application/javascript; charset=utf-8',
  css:'text/css; charset=utf-8', json:'application/json; charset=utf-8',
  webp:'image/webp', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', gif:'image/gif', svg:'image/svg+xml',
  mp4:'video/mp4', webm:'video/webm', bin:'application/octet-stream',
  woff2:'font/woff2', woff:'font/woff', ttf:'font/ttf', ico:'image/x-icon', txt:'text/plain; charset=utf-8'
};
const CTRL = /[\u0000-\u001f\u007f]/;

// manifest allowlist önbelleği. Başarı: 300 sn. Başarısızlık (fail-closed): 10 sn (geçici R2 hatasında hızlı toparlanma).
const manifestCache = new Map(); // version -> { paths:Set|null, at:ms, ttl:ms }
const OK_TTL = 300000, FAIL_TTL = 10000;

function pickOrigin(env, reqOrigin) {
  const list = (env && env.ALLOW_ORIGIN) ? env.ALLOW_ORIGIN.split(',').map(s=>s.trim()).filter(Boolean) : null;
  if (!list || !list.length) return '*';
  if (reqOrigin && list.includes(reqOrigin)) return reqOrigin;
  return list[0];
}
function baseHeaders(env, reqOrigin) {
  const h = new Headers();
  const o = pickOrigin(env, reqOrigin);
  h.set('Access-Control-Allow-Origin', o);
  if (o !== '*') h.set('Vary', 'Origin');
  h.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  h.set('Access-Control-Allow-Headers', 'Range, If-None-Match, If-Range, If-Modified-Since');
  h.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, ETag, Accept-Ranges');
  h.set('Access-Control-Max-Age', '86400');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Cross-Origin-Resource-Policy', 'cross-origin');
  return h;
}
function notFound(env, o, msg){ return new Response(msg||'Not Found', { status:404, headers: baseHeaders(env,o) }); }
function ext(key){ const b = key.slice(key.lastIndexOf('/')+1); const i = b.lastIndexOf('.'); return i<=0 ? '' : b.slice(i+1).toLowerCase(); }

// manifest allowlist. Dönüş: Set (geçerli) | null (yok/okunamaz/geçersiz → fail-closed).
async function loadManifest(env, version) {
  const c = manifestCache.get(version);
  if (c && (Date.now() - c.at) < c.ttl) return c.paths;
  let paths = null;
  try {
    const obj = await env.ASSETS_BUCKET.get(version + '/manifest.json');
    if (obj) {
      const j = JSON.parse(await obj.text());
      if (j && j.files && typeof j.files === 'object') {
        const keys = Object.keys(j.files);
        if (keys.length > 0) paths = new Set(keys);   // yalnız dolu, geçerli manifest kabul
      }
    }
  } catch { paths = null; }
  manifestCache.set(version, { paths, at: Date.now(), ttl: paths ? OK_TTL : FAIL_TTL });
  return paths;
}
function parseRange(range, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((range||'').trim());
  if (!m) return null;
  let [ , s, e ] = m;
  if (s === '' && e === '') return null;
  let start, end;
  if (s === '') { const suf = parseInt(e,10); if (!(suf>0)) return 'unsat'; start = Math.max(0, size - suf); end = size - 1; }
  else { start = parseInt(s,10); end = (e==='') ? size-1 : parseInt(e,10); if (end >= size) end = size-1; }
  if (!(start>=0) || !(end>=start) || start >= size) return 'unsat';
  return { start, end };
}

export default {
  async fetch(request, env, ctx) {
    const reqOrigin = request.headers.get('Origin');
    if (request.method === 'OPTIONS') return new Response(null, { status:204, headers: baseHeaders(env,reqOrigin) });
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response('Method Not Allowed', { status:405, headers: baseHeaders(env,reqOrigin) });

    const url = new URL(request.url);
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return notFound(env, reqOrigin, 'Bad path'); }

    // Kök: sürüm banner'ı
    if (pathname === '/' || pathname === '') {
      const h = baseHeaders(env, reqOrigin); h.set('Content-Type','text/plain; charset=utf-8'); h.set('Cache-Control','no-store');
      return new Response(request.method === 'HEAD' ? null : BANNER, { status:200, headers:h });
    }
    if (pathname.includes('\\') || CTRL.test(pathname) || pathname.includes('..') || pathname.includes('//'))
      return notFound(env, reqOrigin, 'Bad path');

    let segs = pathname.replace(/^\/+/, '').split('/');
    const version = segs[0];
    const vcfg = VERSIONS[version];
    if (!vcfg) return notFound(env, reqOrigin, 'Unknown version');
    if (vcfg.rollback && !(env && env.ROLLBACK_ENABLED === '1')) return notFound(env, reqOrigin, 'Rollback disabled');

    let rest = segs.slice(1);
    if (rest.length && SHA.test(rest[0])) rest = rest.slice(1);
    if (!rest.length) return notFound(env, reqOrigin, 'No path');
    for (const s of rest) { if (s === '' || s.startsWith('.')) return notFound(env, reqOrigin, 'Hidden/empty'); }
    const rel = rest.join('/');
    const e = ext(rel);
    if (!ALLOWED_EXT.has(e)) return notFound(env, reqOrigin, 'Ext not allowed');

    // FAIL-CLOSED manifest allowlist. manifest.json'un kendisi hariç: geçerli manifest yoksa reddet.
    if (rel !== 'manifest.json') {
      const allow = await loadManifest(env, version);
      if (!allow || !allow.has(rel)) return notFound(env, reqOrigin, 'Not allowed (manifest)');
    }

    const key = version + '/' + rel;
    const isManifest = (rel === 'manifest.json');
    const noStore = !!vcfg.rollback;                                  // rollback: edge/tarayıcı cache YOK
    const cacheControl = noStore ? 'no-store'
      : (isManifest ? 'public, max-age=300'
      : (vcfg.immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=300'));

    // Edge cache yalnız cache'lenebilir sürümlerde (rollback hariç) ve tam gövde GET'te.
    const o = pickOrigin(env, reqOrigin);
    const cache = caches.default;
    const cacheKeyUrl = url.origin + '/' + key + (o !== '*' ? ('?o=' + encodeURIComponent(o)) : '');  // ALLOW_ORIGIN kısıtlıysa origin başına ayrı giriş
    const cacheKey = new Request(cacheKeyUrl, { method:'GET' });
    const range = request.headers.get('Range');
    const inm = request.headers.get('If-None-Match');
    const ir = request.headers.get('If-Range');
    if (!noStore && request.method === 'GET' && !range && !inm) {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    }

    const head = await env.ASSETS_BUCKET.head(key);
    if (!head) return notFound(env, reqOrigin, 'Missing');
    const etag = head.httpEtag; const size = head.size;

    if (inm && etag && inm.split(',').map(s=>s.trim()).includes(etag)) {
      const h = baseHeaders(env, reqOrigin); h.set('ETag', etag); h.set('Cache-Control', cacheControl);
      return new Response(null, { status:304, headers:h });
    }

    const headers = baseHeaders(env, reqOrigin);
    headers.set('Content-Type', MIME[e] || 'application/octet-stream');
    headers.set('Cache-Control', cacheControl);
    headers.set('Accept-Ranges', 'bytes');
    if (etag) headers.set('ETag', etag);

    const useRange = range && (!ir || ir === etag);
    if (useRange) {
      const pr = parseRange(range, size);
      if (pr === 'unsat') { const h = baseHeaders(env, reqOrigin); h.set('Content-Range','bytes */'+size); h.set('Accept-Ranges','bytes'); h.set('Cache-Control', cacheControl); return new Response('Range Not Satisfiable', { status:416, headers:h }); }
      if (pr) {
        headers.set('Content-Range', `bytes ${pr.start}-${pr.end}/${size}`);
        headers.set('Content-Length', String(pr.end - pr.start + 1));
        if (request.method === 'HEAD') return new Response(null, { status:206, headers });
        const obj = await env.ASSETS_BUCKET.get(key, { range: { offset: pr.start, length: pr.end - pr.start + 1 } });
        return new Response(obj.body, { status:206, headers });
      }
    }

    headers.set('Content-Length', String(size));
    if (request.method === 'HEAD') return new Response(null, { status:200, headers });
    const obj = await env.ASSETS_BUCKET.get(key);
    if (!obj) return notFound(env, reqOrigin, 'Race');
    const resp = new Response(obj.body, { status:200, headers });
    if (!noStore) ctx.waitUntil(cache.put(cacheKey, resp.clone()));   // rollback edge cache'e YAZILMAZ
    return resp;
  }
};
