#!/usr/bin/env node
// 1N Production Build — tek komut: kaynak doğrulama → iç adres yeniden yazma → minify → seçici obfuscation → CSS opt → medya → SHA-256 manifest.
// Kullanım: node build.mjs [--release v1] [--prod-base https://assets.reklam1n.com/v1] [--no-obf]
import { minify } from 'terser';
import CleanCSS from 'clean-css';
import JsObf from 'javascript-obfuscator';
import { createHash } from 'node:crypto';
import { gzipSync, brotliCompressSync } from 'node:zlib';
const gz=(x)=>gzipSync(Buffer.from(x)).length;
import fs from 'node:fs'; import path from 'node:path';
const ROOT = '/home/user/1n-ronin-assets';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const RELEASE = opt('release', 'v1');
const PROD_BASE = (opt('prod-base', 'https://assets.reklam1n.com/' + RELEASE)).replace(/\/$/, '');
const DO_OBF = !args.includes('--no-obf');
const CSS_LEVEL = parseInt(opt('css-level','2'),10);
const MODE = opt('mode','prod'); // 'prod' | 'rollback' (rollback: minify/obf yok, ham V2.2)
const DIST = path.join(HERE, '..', 'dist', RELEASE);
const allow = JSON.parse(fs.readFileSync(path.join(HERE, opt('allowlist','allowlist.json')), 'utf8'));
// jsDelivr gh base → Production base (SHA düşürülür; yol korunur → tüm iç referanslar aynı sürümde çözülür)
const GH_FULL = /https:\/\/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@[0-9a-f]{7,40}\//g;   // A: tam literal @<sha>/
const GH_BASE = /https:\/\/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@(?![0-9a-f])/g;          // B: çıplak base (CDN + sha + '/yol' kurgusu)
const GH_ANY  = /cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets/;                                     // sızıntı kontrolü
function rewrite(code) { return code.replace(GH_FULL, PROD_BASE + '/').replace(GH_BASE, PROD_BASE + '/'); }
// "özgün 1N modülü" → obfuscation uygun; kütüphane/3. taraf değil (bizde yok zaten, hepsi bizim)
const OBF_SKIP = /gsap|vault|lodash|react|requirejs/i; // kritik/ağır olanlar yalnız minify (perf)
const CRITICAL = /ronin|samurai-video|video-m5|floating|menu-close|n1-header|site-wix|global-shell|site-markup|career|n1-(kreatif|e-ticaret|sosyal|reklam|uiux|yapay|uygulama|kisaca|markalar|yasal)/i; // perf-kritik: agresif obf YOK
const obfOptions = {
  seed: 19470101,
  compact: true, controlFlowFlattening: false, deadCodeInjection: false,
  debugProtection: false, disableConsoleOutput: false, selfDefending: false,
  stringArray: true, stringArrayThreshold: 0.75, stringArrayEncoding: ['none'], rotateStringArray: true, stringArrayRotate: true,
  identifierNamesGenerator: 'mangled', renameGlobals: false, numbersToExpressions: false,
  simplify: true, splitStrings: false, transformObjectKeys: false, unicodeEscapeSequence: false,
};
const LICENSE_RB = '/*! 1N Digital Media — reklam1n.com — V2.2 rollback (ham, degistirilmemis davranis). */\n';
const LICENSE = '/*! 1N Digital Media — reklam1n.com — Production build ' + RELEASE + '. Tum haklari saklidir. */\n';
fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST, { recursive: true });
const manifest = { release: RELEASE, prodBase: PROD_BASE, builtAt: new Date().toISOString(), obfuscation: DO_OBF, files: {} };
const report = []; let errors = 0;
const sz = (b) => ({ raw: b.length, gzip: gzipSync(b).length, brotli: brotliCompressSync(b).length });
for (const rel of allow.js) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8'); const before = Buffer.byteLength(src);
  let code = rewrite(src);
  // sourceMappingURL referanslarını kaldır (Production'da kaynak harita yok)
  code = code.replace(/\/\/[#@]\s*sourceMappingURL=.*$/gm, '');
  let out, tag;
  try {
    if (MODE === 'rollback') { out = LICENSE_RB + code; tag = 'rewrite-only (rollback)'; }
    else {
    const m = await minify(code, { compress: { drop_debugger: true, passes: 2 }, mangle: { keep_classnames: false }, format: { comments: /^\!/ } });
    const mini = m.code;
    const base = path.basename(rel);
    const eligible = DO_OBF && !OBF_SKIP.test(base) && !CRITICAL.test(base);
    if (eligible) {
      const obf = JsObf.obfuscate(mini, obfOptions).getObfuscatedCode();
      // UYARLAMALI: karar TEL maliyetine (gzip) göre. Obfuscation gzip'i %15'ten az büyütüyorsa uygula; aksi halde minify-only.
      const gm = gz(mini), go = gz(obf), add = go - gm;
      // Karar: kritik olmayan özgün mantık modülü + mutlak tel (gzip) maliyeti ≤ 4 KB → hafif obfuscation uygula; aksi halde minify-only.
      if (add <= 4096) { out = obf; tag = 'minify+obf (+' + add + 'B gzip)'; }
      else { out = mini; tag = 'minify (obf +' + add + 'B gzip → atlandı)'; }
    } else { out = mini; tag = CRITICAL.test(base) ? 'minify (perf-kritik: obf yok)' : (OBF_SKIP.test(base) ? 'minify (kütüphane)' : 'minify'); }
    out = LICENSE + out;
    }
  } catch (e) { console.error('HATA', rel, e.message); errors++; continue; }
  const dst = path.join(DIST, rel); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, out);
  const buf = Buffer.from(out); const h = createHash('sha256').update(buf).digest('hex');
  manifest.files[rel] = { sha256: h, ...sz(buf), tag };
  report.push({ rel, before, after: buf.length, pct: Math.round((1 - buf.length / before) * 100), tag });
}
for (const rel of allow.css) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8'); const before = Buffer.byteLength(src);
  const out = MODE === 'rollback' ? rewrite(src) : new CleanCSS({ level: CSS_LEVEL }).minify(rewrite(src)).styles;
  const dst = path.join(DIST, rel); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, out);
  const buf = Buffer.from(out); manifest.files[rel] = { sha256: createHash('sha256').update(buf).digest('hex'), ...sz(buf), tag: 'css-min' };
  report.push({ rel, before, after: buf.length, pct: Math.round((1 - buf.length / before) * 100), tag: 'css-min' });
}
let mediaBytes = 0;
for (const rel of allow.media) {
  const buf = fs.readFileSync(path.join(ROOT, rel)); const dst = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, buf); mediaBytes += buf.length;
  manifest.files[rel] = { sha256: createHash('sha256').update(buf).digest('hex'), raw: buf.length, tag: 'media' };
}
fs.writeFileSync(path.join(DIST, 'manifest.json'), JSON.stringify(manifest, null, 1));
// güvenlik son kontrol: dist'te kaynak harita / gh adresi / sır kalmadı mı
let leaks = 0;
for (const rel of [...allow.js, ...allow.css]) { const t = fs.readFileSync(path.join(DIST, rel), 'utf8'); if (GH_ANY.test(t)) { console.error('SIZDI gh-adresi:', rel); leaks++; } if (/sourceMappingURL/.test(t)) { console.error('SIZDI source-map:', rel); leaks++; } }
const sum = report.reduce((a, r) => (a.before += r.before, a.after += r.after, a), { before: 0, after: 0 });
fs.writeFileSync(path.join(HERE, '..', 'build', 'build-report.json'), JSON.stringify({ release: RELEASE, prodBase: PROD_BASE, obfuscation: DO_OBF, errors, leaks, js: allow.js.length, css: allow.css.length, media: allow.media.length, mediaBytes, totalBefore: sum.before, totalAfter: sum.after, pct: Math.round((1 - sum.after / sum.before) * 100), report }, null, 1));
console.log(`BUILD ${RELEASE} | JS ${allow.js.length} CSS ${allow.css.length} medya ${allow.media.length} | kod ${(sum.before/1024).toFixed(0)}KB→${(sum.after/1024).toFixed(0)}KB (−${Math.round((1-sum.after/sum.before)*100)}%) | hata ${errors} | sızıntı ${leaks}`);
if (errors || leaks) process.exit(1);
