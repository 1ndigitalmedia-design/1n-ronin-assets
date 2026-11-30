// worker.js gateway mantığının otomatik testi (Node, R2+cache shim). Gerçek Cloudflare gerektirmez.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE,'../dist/test');
const ROLLBACK_ROOT = path.resolve(HERE,'../dist/rollback-v22');
const V2_ROOT = path.resolve(HERE,'../dist/v2');
function diskPath(key){ // v1/<rel> → dist/test/<rel> ; rollback-v22/<rel> → dist/rollback-v22/<rel>
  if (key.startsWith('v2/')) return path.join(V2_ROOT, key.slice(3));
  if (key.startsWith('v1/')) return path.join(ROOT, key.slice(3));
  if (key.startsWith('rollback-v22/')) return path.join(ROLLBACK_ROOT, key.slice('rollback-v22/'.length));
  return null;
}
// manifest.json shim (dist/test/manifest.json → key v1/manifest.json)
function readKey(key){ if(key==='v2/manifest.json') return existsSync(path.join(V2_ROOT,'manifest.json'))?readFileSync(path.join(V2_ROOT,'manifest.json')):null;
  if(key==='v1/manifest.json') return existsSync(path.join(ROOT,'manifest.json'))?readFileSync(path.join(ROOT,'manifest.json')):null;
  if(key==='rollback-v22/manifest.json') return existsSync(path.join(ROLLBACK_ROOT,'manifest.json'))?readFileSync(path.join(ROLLBACK_ROOT,'manifest.json')):null;
  const p=diskPath(key); return p&&existsSync(p)&&statSync(p).isFile()?readFileSync(p):null; }
function etagOf(buf){ return '"'+createHash('sha256').update(buf).digest('hex').slice(0,16)+'"'; }
const R2 = {
  async head(key){ const b=readKey(key); return b?{httpEtag:etagOf(b),size:b.length}:null; },
  async get(key,opts){ const b=readKey(key); if(!b)return null; const et=etagOf(b);
    if(opts&&opts.range){ const {offset,length}=opts.range; return {body:b.subarray(offset,offset+length),httpEtag:et,size:b.length,range:{offset,length}}; }
    return {body:b,httpEtag:et,size:b.length,async text(){return b.toString('utf8');}}; },
};
const cacheStore=new Map();
globalThis.caches={ default:{ async match(req){return cacheStore.get(req.url)?cacheStore.get(req.url).clone():undefined;}, async put(req,resp){cacheStore.set(req.url,resp.clone());} } };
const ctx={ waitUntil(p){ } };
const { default: worker } = await import('../worker/worker.js');
const BASE='https://1n-production-assets.app-309.workers.dev';
const envDefault={ ASSETS_BUCKET:R2 };
async function call(url,opt={},env=envDefault){ return worker.fetch(new Request(url,opt),env,ctx); }
let pass=0,fail=0; const F=[];
function ok(c,n){ c?pass++:(fail++,F.push(n)); }
const P='wix-global-shell-v1/modules/n1-header-v16.js';
const BIN='wix-v647/media/ronin-Bd-v67-a.bin';
// 1) 200 + MIME + CORS + ETag + nosniff + CORP + immutable
let r=await call(`${BASE}/v1/${P}`,{headers:{Origin:'https://www.reklam1n.com'}});
ok(r.status===200,'200'); ok(r.headers.get('content-type').startsWith('application/javascript'),'MIME js');
ok(r.headers.get('access-control-allow-origin')==='*','CORS *'); ok(!!r.headers.get('etag'),'ETag');
ok(r.headers.get('x-content-type-options')==='nosniff','nosniff'); ok(r.headers.get('cross-origin-resource-policy')==='cross-origin','CORP');
ok(/immutable/.test(r.headers.get('cache-control')),'immutable');
// 2) OPTIONS 204
r=await call(`${BASE}/v1/${P}`,{method:'OPTIONS',headers:{Origin:'https://www.reklam1n.com'}}); ok(r.status===204,'OPTIONS 204');
// 3) HEAD 200 gövdesiz
r=await call(`${BASE}/v1/${P}`,{method:'HEAD'}); ok(r.status===200&&(await r.arrayBuffer()).byteLength===0,'HEAD gövdesiz');
// 4) opsiyonel sha → aynı içerik
const a=await (await call(`${BASE}/v1/${P}`)).text();
const bb=await (await call(`${BASE}/v1/deadbeefdeadbeefdeadbeef/${P}`)).text(); ok(a===bb&&a.length>0,'opsiyonel sha aynı içerik');
// 5) Range 206 + Content-Range + Content-Length
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=0-1023'}}); { const cr=r.headers.get('content-range')||''; ok(r.status===206,'Range 206');
ok(/^bytes 0-1023\/\d+$/.test(cr),'Content-Range biçim');
ok(r.headers.get('content-length')==='1024','Range Content-Length');
ok((await r.arrayBuffer()).byteLength===1024,'Range gövde 1024'); }
// 6) suffix range bytes=-500
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=-500'}}); ok(r.status===206&&r.headers.get('content-length')==='500','suffix range 500');
// 7) açık uçlu bytes=100-
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=100-'}}); { const cr=r.headers.get('content-range')||''; const sz=+(cr.split('/')[1]||0); ok(r.status===206&&(+r.headers.get('content-length'))===sz-100,'açık uçlu range'); }
// 8) 416 karşılanamaz + Content-Range bytes */size
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=999999999-'}}); ok(r.status===416&&/^bytes \*\/\d+$/.test(r.headers.get('content-range')),'416 + Content-Range */size');
// 9) If-None-Match 304
r=await call(`${BASE}/v1/${P}`); const et=r.headers.get('etag');
r=await call(`${BASE}/v1/${P}`,{headers:{'If-None-Match':et}}); ok(r.status===304,'304 If-None-Match');
// 10) If-Range eşleşmezse tam gövde (200)
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=0-1023','If-Range':'"yanlis"'}}); ok(r.status===200,'If-Range eşleşmez → 200 tam');
// 11) If-Range eşleşirse 206
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=0-1023','If-Range':et}}); // et header'ınki değil; bin'in kendi etag'ı lazım
const binEt=(await call(`${BASE}/v1/${BIN}`)).headers.get('etag');
r=await call(`${BASE}/v1/${BIN}`,{headers:{Range:'bytes=0-1023','If-Range':binEt}}); ok(r.status===206,'If-Range eşleşir → 206');
// 12) gizli dosya engeli
r=await call(`${BASE}/v1/wix-global-shell-v1/.gizli`); ok(r.status===404,'gizli dosya 404');
// 13) kötü uzantı
r=await call(`${BASE}/v1/wix-global-shell-v1/x.php`); ok(r.status===404,'kötü uzantı 404');
// 14) path traversal
r=await call(`${BASE}/v1/../etc/passwd`); ok(r.status===404,'traversal 404');
r=await call(`${BASE}/v1/wix%2f..%2f..%2fetc`); ok(r.status===404,'encoded traversal 404');
// 15) ters slash / kontrol karakteri
r=await call(`${BASE}/v1/wix\\x.js`); ok(r.status===404,'ters slash 404');
// 16) manifest allowlist dışı (geçerli uzantı ama pakette yok)
r=await call(`${BASE}/v1/wix-global-shell-v1/olmayan-dosya.js`); ok(r.status===404,'manifest dışı 404');
// 17) rollback varsayılan KAPALI
r=await call(`${BASE}/rollback-v22/${P}`); ok(r.status===404,'rollback varsayılan kapalı 404');
// 18) rollback etkinleştirilince açık
r=await call(`${BASE}/rollback-v22/${P}`,{},{ASSETS_BUCKET:R2,ROLLBACK_ENABLED:'1'}); ok(r.status===200,'rollback ROLLBACK_ENABLED=1 → 200');
// 19) bilinmeyen sürüm
r=await call(`${BASE}/v9/${P}`); ok(r.status===404,'bilinmeyen sürüm 404');
// 20) method
r=await call(`${BASE}/v1/${P}`,{method:'POST'}); ok(r.status===405,'POST 405');
// 21) edge cache: 2. GET cache'ten (shim), HEAD/Range cache'lenmez
await call(`${BASE}/v1/${P}`); ok(cacheStore.has(`${BASE}/v1/${P}`),'edge cache: tam GET yazıldı');
const FRESH='wix-v647/media/ronin-Bd-v67-b.bin'; cacheStore.clear(); await call(`${BASE}/v1/${FRESH}`,{headers:{Range:'bytes=0-9'}}); ok(!cacheStore.has(`${BASE}/v1/${FRESH}`),'edge cache: Range yazılmadı'); await call(`${BASE}/v1/${FRESH}`,{method:'HEAD'}); ok(!cacheStore.has(`${BASE}/v1/${FRESH}`),'edge cache: HEAD yazılmadı');
// 22) manifest.json kısa cache (immutable değil)
r=await call(`${BASE}/v1/manifest.json`); ok(r.status===200&&!/immutable/.test(r.headers.get('cache-control')),'manifest kısa cache');

// ===== V1.2.1 ek senaryolar =====
// taze worker örneği (benzersiz import → taze manifestCache)
async function freshWorker(){ const m=await import('../worker/worker.js?fresh='+Math.random()); return m.default; }
function R2with(manifestBytesOrNull){ return { async head(k){ if(k.endsWith('/manifest.json')) return manifestBytesOrNull?{httpEtag:'"m"',size:manifestBytesOrNull.length}:null; return R2.head(k); },
  async get(k,o){ if(k.endsWith('/manifest.json')) return manifestBytesOrNull?{body:manifestBytesOrNull,httpEtag:'"m"',size:manifestBytesOrNull.length,async text(){return manifestBytesOrNull.toString('utf8');}}:null; return R2.get(k,o); } }; }

// 23) Kök banner
{ const r=await call(`${BASE}/`); const t=await r.text(); ok(r.status===200&&t==='1N DIGITAL MEDIA | Production Asset Gateway V1.2.2','kök banner metni'); ok(/no-store/.test(r.headers.get('cache-control')||''),'banner no-store'); }
{ const r=await call(`${BASE}/`,{method:'HEAD'}); ok(r.status===200&&(await r.arrayBuffer()).byteLength===0,'banner HEAD gövdesiz'); }

// 24) rollback no-store + edge cache'e YAZILMAZ
{ const envRB={ASSETS_BUCKET:R2,ROLLBACK_ENABLED:'1'}; cacheStore.clear();
  const r=await call(`${BASE}/rollback-v22/${P}`,{},envRB); ok(r.status===200,'rollback açık 200');
  ok((r.headers.get('cache-control')||'')==='no-store','rollback Cache-Control no-store');
  ok(!cacheStore.has(`${BASE}/rollback-v22/${P}`)&&cacheStore.size===0,'rollback edge cache YAZILMADI'); }

// 25) FAIL-CLOSED: manifest yok → varlık 404 (taze worker)
{ const w=await freshWorker(); const env={ASSETS_BUCKET:R2with(null)};
  const r=await w.fetch(new Request(`${BASE}/v1/${P}`),env,ctx); ok(r.status===404,'fail-closed: manifest yok → 404'); }
// 26) FAIL-CLOSED: geçersiz JSON → 404
{ const w=await freshWorker(); const env={ASSETS_BUCKET:R2with(Buffer.from('{bozuk json'))};
  const r=await w.fetch(new Request(`${BASE}/v1/${P}`),env,ctx); ok(r.status===404,'fail-closed: geçersiz manifest → 404'); }
// 27) FAIL-CLOSED: boş files → 404
{ const w=await freshWorker(); const env={ASSETS_BUCKET:R2with(Buffer.from('{"files":{}}'))};
  const r=await w.fetch(new Request(`${BASE}/v1/${P}`),env,ctx); ok(r.status===404,'fail-closed: boş manifest → 404'); }
// 28) FAIL-CLOSED değilken (geçerli manifest) aynı varlık 200 — regresyon
{ const w=await freshWorker(); const man=JSON.stringify({files:{[P]:{sha256:'x'}}}); const env={ASSETS_BUCKET:R2with(Buffer.from(man))};
  const r=await w.fetch(new Request(`${BASE}/v1/${P}`),env,ctx); ok(r.status===200,'geçerli manifest → 200 (regresyon)'); }

// 29) ALLOW_ORIGIN edge cache uyumu: origin başına ayrı cache + ACAO echo + Vary
{ const w=await freshWorker(); const env={ASSETS_BUCKET:R2,ALLOW_ORIGIN:'https://www.reklam1n.com,https://reklam1n.com'};
  const r1=await w.fetch(new Request(`${BASE}/v1/${P}`,{headers:{Origin:'https://www.reklam1n.com'}}),env,ctx);
  ok(r1.headers.get('access-control-allow-origin')==='https://www.reklam1n.com','ALLOW_ORIGIN: izinli echo');
  ok(/Origin/i.test(r1.headers.get('vary')||''),'ALLOW_ORIGIN: Vary Origin');
  const r2=await w.fetch(new Request(`${BASE}/v1/${P}`,{headers:{Origin:'https://kotu.example'}}),env,ctx);
  ok(r2.headers.get('access-control-allow-origin')==='https://www.reklam1n.com','ALLOW_ORIGIN: izinsiz → ilk izinli, yansıtmaz');
  // iki origin iki ayrı cache girişi (anahtar ?o= ile)
  ok(cacheStore.has(`${BASE}/v1/${P}?o=`+encodeURIComponent('https://www.reklam1n.com')),'ALLOW_ORIGIN: origin başına ayrı cache'); }

// 30) v2 sürümü: Ronin Bx bin'leri + home m5 servis edilir
{ const w=await freshWorker(); const r=await w.fetch(new Request(`${BASE}/v2/wix-v647/media/ronin-Bx-v67-a.bin`),envDefault,ctx); ok(r.status===200,'v2 Bx bin 200 (regresyon düzeltmesi)'); }
{ const w=await freshWorker(); const r=await w.fetch(new Request(`${BASE}/v2/wix-home-v656/site/n1-home-m5.css`),envDefault,ctx); ok(r.status===200&&(r.headers.get('content-type')||'').includes('text/css'),'v2 home-m5.css 200'); }

console.log(`WORKER TEST: ${pass} geçti, ${fail} kaldı`); if(fail){console.log('KALDI:',F);process.exit(1);}
