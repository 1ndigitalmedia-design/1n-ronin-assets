/**
 * 1N Production Asset Gateway V1.2 FINAL — Cloudflare Worker (R2 arkası)
 * Doğrudan Cloudflare "Edit code" alanına yapıştırılabilir tek dosya.
 *
 * Binding (Settings → Variables):  R2 bucket binding: ASSETS_BUCKET → 1n-production-assets
 * Değişken (opsiyonel):            ROLLBACK_ENABLED = "1"   (yalnız geri dönüş aktivasyonunda)
 *                                  ALLOW_ORIGIN     = "https://www.reklam1n.com,https://reklam1n.com" (opsiyonel kısıtlama)
 *
 * Yol şeması:
 *   GET /v1/<yol>                 → R2 anahtarı v1/<yol>
 *   GET /v1/<7-40hex-sha>/<yol>   → R2 anahtarı v1/<yol>   (sha güvenli normalize edilir; manifest allowlist ile doğrulanır)
 *   GET /rollback-v22/<yol>       → yalnız ROLLBACK_ENABLED="1" iken; aksi halde 404
 *
 * Güvenlik: uzantı allowlist + manifest allowlist (çift kapı), decodeURIComponent hata kontrolü,
 * gizli dosya / boş segment / ters slash / kontrol karakteri / path traversal engeli, nosniff + CORP.
 */
const VERSIONS = { 'v1': { immutable: true }, 'rollback-v22': { immutable: true, rollback: true } };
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

// manifest allowlist önbelleği (modül kapsamı, kısa TTL)
const manifestCache = new Map(); // version -> { paths:Set, at:ms }
const MANIFEST_TTL = 300000;

function pickOrigin(env, reqOrigin) {
  const list = (env && env.ALLOW_ORIGIN) ? env.ALLOW_ORIGIN.split(',').map(s=>s.trim()).filter(Boolean) : null;
  if (!list) return '*';                               // statik, kimliksiz varlıklar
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

async function loadManifest(env, version) {
  const c = manifestCache.get(version);
  if (c && (Date.now() - c.at) < MANIFEST_TTL) return c.paths;
  const obj = await env.ASSETS_BUCKET.get(version + '/manifest.json');
  if (!obj) { manifestCache.set(version, { paths:null, at:Date.now() }); return null; } // manifest yoksa null → uzantı kapısı devrede
  let paths = null;
  try { const j = JSON.parse(await obj.text()); paths = new Set(Object.keys(j.files || {})); } catch { paths = null; }
  manifestCache.set(version, { paths, at:Date.now() });
  return paths;
}

// Range başlığını güvenli ayrıştır → {start,end} ya da null (geçersiz) / 'unsat' (karşılanamaz)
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
    // decodeURIComponent güvenli
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return notFound(env, reqOrigin, 'Bad path'); }
    if (pathname.includes('\\') || CTRL.test(pathname) || pathname.includes('..') || pathname.includes('//'))
      return notFound(env, reqOrigin, 'Bad path');

    let segs = pathname.replace(/^\/+/, '').split('/');
    const version = segs[0];
    const vcfg = VERSIONS[version];
    if (!vcfg) return notFound(env, reqOrigin, 'Unknown version');
    if (vcfg.rollback && !(env && env.ROLLBACK_ENABLED === '1')) return notFound(env, reqOrigin, 'Rollback disabled');

    let rest = segs.slice(1);
    if (rest.length && SHA.test(rest[0])) rest = rest.slice(1);   // opsiyonel <sha>/ normalize
    if (!rest.length) return notFound(env, reqOrigin, 'No path');
    for (const s of rest) { if (s === '' || s.startsWith('.')) return notFound(env, reqOrigin, 'Hidden/empty'); } // gizli dosya / boş segment
    const rel = rest.join('/');
    const e = ext(rel);
    if (!ALLOWED_EXT.has(e)) return notFound(env, reqOrigin, 'Ext not allowed');

    // manifest allowlist (uzantıya ek ikinci kapı). manifest.json her zaman serbest (allowlist kaynağı).
    if (rel !== 'manifest.json') {
      const allow = await loadManifest(env, version);
      if (allow && !allow.has(rel)) return notFound(env, reqOrigin, 'Not in manifest');
    }

    const key = version + '/' + rel;
    const isAsset = rel !== 'manifest.json';
    const cacheControl = isAsset && vcfg.immutable
      ? 'public, max-age=31536000, immutable'           // yalnız değişmez sürüm adresleri
      : 'public, max-age=300';                           // manifest: kısa

    // Edge cache: YALNIZ tam gövde GET; anahtar normalize (sha'sız, range'siz, origin'siz). HEAD/Range/206/304/hata cache'lenmez.
    const cache = caches.default;
    const cacheKey = new Request(url.origin + '/' + key, { method:'GET' });
    const range = request.headers.get('Range');
    const inm = request.headers.get('If-None-Match');
    const ir = request.headers.get('If-Range');
    if (request.method === 'GET' && !range && !inm) {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    }

    // R2
    const head = await env.ASSETS_BUCKET.head(key);
    if (!head) return notFound(env, reqOrigin, 'Missing: ' + key);
    const etag = head.httpEtag; const size = head.size;

    // 304
    if (inm && etag && inm.split(',').map(s=>s.trim()).includes(etag)) {
      const h = baseHeaders(env, reqOrigin); h.set('ETag', etag); h.set('Cache-Control', cacheControl);
      return new Response(null, { status:304, headers:h });
    }

    const headers = baseHeaders(env, reqOrigin);
    headers.set('Content-Type', MIME[e] || 'application/octet-stream');
    headers.set('Cache-Control', cacheControl);
    headers.set('Accept-Ranges', 'bytes');
    if (etag) headers.set('ETag', etag);

    // Range (If-Range: etag eşleşmezse tam gövde)
    const useRange = range && (!ir || ir === etag);
    if (useRange) {
      const pr = parseRange(range, size);
      if (pr === 'unsat') { const h = baseHeaders(env, reqOrigin); h.set('Content-Range', 'bytes */' + size); h.set('Accept-Ranges','bytes'); return new Response('Range Not Satisfiable', { status:416, headers:h }); }
      if (pr) {
        headers.set('Content-Range', `bytes ${pr.start}-${pr.end}/${size}`);
        headers.set('Content-Length', String(pr.end - pr.start + 1));
        if (request.method === 'HEAD') return new Response(null, { status:206, headers });
        const obj = await env.ASSETS_BUCKET.get(key, { range: { offset: pr.start, length: pr.end - pr.start + 1 } });
        return new Response(obj.body, { status:206, headers });
      }
    }

    // Tam gövde
    headers.set('Content-Length', String(size));
    if (request.method === 'HEAD') return new Response(null, { status:200, headers });
    const obj = await env.ASSETS_BUCKET.get(key);
    if (!obj) return notFound(env, reqOrigin, 'Race: ' + key);
    const resp = new Response(obj.body, { status:200, headers });
    // yalnız tam 200 GET cache'lenir
    ctx.waitUntil(cache.put(cacheKey, resp.clone()));
    return resp;
  }
};
