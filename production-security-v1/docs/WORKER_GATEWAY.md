# WORKER_GATEWAY — Cloudflare Worker + R2 Production Asset Gateway (V1.2.1 FINAL)

Worker: `1n-production-assets` · `https://1n-production-assets.app-309.workers.dev` · R2 binding `ASSETS_BUCKET` → bucket `1n-production-assets` (Standard, EEUR) · **R2 Public Access KAPALI** (erişim yalnız Worker). DNS/nameserver değişmedi; `assets.reklam1n.com` kullanılmıyor.

> Worker **henüz nihai Production değil.** Önce trafik kapasitesi, performans ve güvenilirlik doğrulanacak.

Tek dosya Worker kodu: **`production-security-v1/worker/worker.js`** — doğrudan Cloudflare "Edit code" alanına yapıştırılabilir.

**Kök sürüm doğrulaması:** `GET /` → `1N DIGITAL MEDIA | Production Asset Gateway V1.2.1` (düz metin, `no-store`).

## V1.2.1 güvenlik düzeltmeleri (son bağımsız inceleme)
- **FAIL-CLOSED manifest:** `<sürüm>/manifest.json` yok, okunamaz, geçersiz JSON ya da boş `files` ise — `manifest.json`'un kendisi hariç — **tüm erişim 404** ile reddedilir (uzantı kontrolüne düşülmez). Geçici R2 hatasında başarısızlık yalnız 10 sn önbelleklenir (hızlı toparlanma), başarı 300 sn.
- **rollback-v22 `Cache-Control: no-store` + edge cache bypass:** geri dönüş kaynakları ne tarayıcı ne edge cache'ine yazılır. `ROLLBACK_ENABLED` kaldırıldığında **yeni ağ istekleri tamamen kapanır** (önbellekten servis riski yok).
- **ALLOW_ORIGIN ↔ edge cache uyumu:** `ALLOW_ORIGIN` kısıtlıyken yanıt `Access-Control-Allow-Origin` istek origin'ini yansıtır + `Vary: Origin`; edge cache anahtarı **origin başına ayrılır** (`?o=<origin>`) → çapraz-origin sızıntısı yok. Varsayılan (`*`) origin'den bağımsız tek giriş.

## 1. Yol şeması
```
GET /v1/<yol>                  → R2 anahtarı: v1/<yol>
GET /v1/<7-40hex-sha>/<yol>    → R2 anahtarı: v1/<yol>   (sha güvenli normalize edilir)
GET /rollback-v22/<yol>        → yalnız ROLLBACK_ENABLED="1" iken; aksi halde 404
```
Opsiyonel SHA atlama gereklidir: bazı sayfa JS'leri adresi `CDN + "<sha>/yol"` biçiminde kurar; isteğe sha girebilir.

## 2. Güvenlik kontrolleri (V1.0 + sertleştirme) — worker.js'de uygulandı
- **Uzantı allowlist** (js, css, json, webp, png, jpg, gif, svg, mp4, webm, bin, woff2, woff, ttf, ico, txt).
- **Manifest allowlist (ikinci kapı):** normalize edilmiş yol, R2'deki `<sürüm>/manifest.json` dosya listesinde değilse 404. Sadece uzantıya güvenilmez.
- `decodeURIComponent` hata kontrolü (bozuk kodlama → 404).
- **Gizli dosya** (`.` ile başlayan segment), **boş segment**, **ters slash** (`\`), **kontrol karakteri** (`\u0000-\u001f`, `\u007f`), **path traversal** (`..`, `//`, encoded) → 404.
- `X-Content-Type-Options: nosniff` + `Cross-Origin-Resource-Policy: cross-origin`.
- Yalnız GET/HEAD/OPTIONS (diğer → 405).

## 3. SHA normalize güvenliği (bağımsız doğrulandı — madde 2)
"Aynı yol farklı commit'lerde farklı içerik" riski bağımsız kontrol edildi: canlı sette aynı yol **5** kez iki farklı SHA'da yükleniyor (hepsi partner görseli) ve **beşi de byte-özdeş** (SHA'lar arası sha256 aynı). Yani yanlış kaynak eşlemesi mümkün değil. Ek güvence: Worker, sha'yı normalize ettikten sonra yolu **manifest allowlist** ile doğrular; Production sürümü tek tutarlı snapshot olduğu için her yolda tek içerik vardır.

## 4. Range / koşullu istek (madde 3) — otomatik test edildi
- Geçerli range → **206** + `Content-Range: bytes s-e/size` + doğru `Content-Length` + `Accept-Ranges: bytes`.
- **Suffix** (`bytes=-500`) ve **açık uçlu** (`bytes=100-`) desteklenir.
- Karşılanamaz range → **416** + `Content-Range: bytes */size`.
- **HEAD** gövdesiz (200/206).
- **If-None-Match** eşleşir → **304**; **If-Range** eşleşmezse tam gövde (200), eşleşirse 206.

## 5. Edge cache (madde 4) — otomatik test edildi
- **Yalnız tam gövde 200 GET** `caches.default`'a yazılır. HEAD, Range/206, 304 ve hata yanıtları cache'lenmez (tam dosya cache girişini bozmaz).
- Cache anahtarı normalize: sürüm + yol (sha'sız, range'siz, origin'siz) → sha'lı/sha'sız istek aynı girişi paylaşır.
- CORS cache uyumlu: statik kimliksiz varlıklar için `Access-Control-Allow-Origin: *` (origin'den bağımsız, cache güvenli). İsteğe bağlı `ALLOW_ORIGIN` değişkeniyle kısıtlanırsa `Vary: Origin` eklenir.

## 6. immutable cache (madde 7)
`Cache-Control: public, max-age=31536000, immutable` **yalnız değişmez sürüm adreslerine** (`v1/…`, `rollback-v22/…` varlık dosyaları). `manifest.json` kısa cache (`max-age=300`) — allowlist güncellenebilsin.

## 7. rollback-v22 aktivasyonu (madde 5)
Ham V2.2 geri dönüş kaynakları R2'de `rollback-v22/…` altında durur ama **varsayılan KAPALI**: Worker yalnız `ROLLBACK_ENABLED="1"` değişkeni varken sunar.
**Aktivasyon:** Cloudflare → Worker `1n-production-assets` → Settings → Variables → `ROLLBACK_ENABLED = 1` ekle → Deploy. Geri dönüş biter bitmez değişkeni kaldırın (tekrar kapalı). Bu sırada Wix Server URL'lerini `ROLLBACK.md` §2 Worker geri dönüş adreslerine alın.

## 8. Mevcut Worker V1.0 → V1.2 güncelleme
Canlı Worker'ınıza (`f98ee036`) bu ortamdan erişilemedi (workers.dev proxy engelli). `worker/worker.js` içeriğini Cloudflare "Edit code" alanına yapıştırıp Deploy edin; ardından `ROLLBACK_ENABLED` dışındaki davranış hazır. **Kritik:** opsiyonel `<sha>/` atlama + manifest allowlist yoksa menü verisi/footer 404 verir.

## 9. R2'ye yükleme (madde 8)
**`package/1n-production-assets-r2.zip`** — ZIP kök klasörleri R2 anahtar önekidir.
- **Bağımsız sayım:** ZIP'te **238 gerçek dosya** (94 dizin girişi hariç; toplam 332 giriş). **v1/ 119 dosya** (118 varlık + `manifest.json`), **rollback-v22/ 119 dosya**. (Önceki "330" sayısı dizin girişlerini de sayıyordu; gerçek dosya 236 idi, manifest eklenince 238.)
- R2 panelinden içeriği **bucket köküne** çıkarın → anahtarlar `v1/…`, `rollback-v22/…`.
- `manifest.json` dahil (Worker allowlist + doğrulama bunu kullanır).

## 10. Free plan ve maliyet (madde 8)
**Workers Free: 100.000 istek/gün.** workers.dev'de **edge cache kullanılsa bile her istek bir Worker çağrısıdır** (Worker atlanmaz). Gerçek trafik verisine erişilemediği için **ücretsiz kullanım garantisi verilmez.**
- Bir sayfa ~30 dosya; tarayıcı önbelleği (immutable) tekrar ziyaretleri ~0 isteğe indirir.
- Worker çağrısını tamamen düşürmek isterseniz: özel alan adı + Cloudflare **Cache Rules** (edge cache Worker'dan ÖNCE sunar) ya da Workers Paid ($5/ay, 10M/ay). **Satın alma yapılmadı.**
- R2 Class B okuma ücretsiz 10M/ay; immutable + edge cache ile origin okuma minimumda. Depolama ~54 MB (iki sürüm) < 10 GB. Egress $0. (Resmi oranlar bu ortamdan doğrulanamadı.)

## 11. Testler
**Otomatik (bu ortamda, R2+cache shim ile Worker mantığı):** `tests/worker-test.mjs` → **48/48 geçti** (34 temel + 14 V1.2.1: fail-closed manifest yok/geçersiz/boş→404 & geçerli→200, rollback no-store & edge-cache yazılmaz, kök banner & HEAD, ALLOW_ORIGIN echo/Vary/origin-başına-cache): 200/MIME/CORS/ETag/nosniff/CORP/immutable, OPTIONS 204, HEAD, opsiyonel-sha, Range 206/suffix/açık-uçlu, 416+`*/size`, 304, If-Range, gizli/kötü-uzantı/traversal/ters-slash 404, manifest-dışı 404, rollback kapalı/açık, bilinmeyen sürüm 404, POST 405, edge cache yalnız tam GET.

**Tarayıcı (Production paketi, worker-sim ile aynı kaynak):** `tests/wk-local.js` → **WebKit 1440+390 ve Chromium 1440+390 geçti**: sürüm 1.2.0, header+footer render, 6 menü başlığı, 3 kart (Başlangıca Dön·A7·1N Intelligence), Intelligence→/intelligence, **0 JS hatası**. (Madde 9: önceki WebKit masaüstü "takılması" `route.fulfill` ile canlı Wix sayfasına çapraz-kaynak script enjeksiyonunun WebKit CORS reddiydi — bir harness artefaktı; aynı kaynakta tekrarlı testlerle WebKit tam geçti. Zamanlama değildi.)

**Gerçek Cloudflare'de doğrulanamayanlar (bu ortamdan workers.dev engelli):** canlı Worker 200/MIME/CORS/Range/ETag/edge-cache davranışı ve SHA-256 bütünlük. R2 yüklemesinden sonra sizin ortamınızda:
- Windows: `powershell -ExecutionPolicy Bypass -File scripts/verify-worker.ps1` (jq/Git Bash gerekmez; SHA-256 bütünlük dahil).
- Linux/mac: `bash scripts/verify-worker.sh`.

---

## 12. V1.2.2 — Görsel regresyon düzeltmesi (yeni sürüm `v2`)
V1.2.1 gerçek Wix ortamında görsel kabul testinden kaldı (masaüstü Ronin kayıp; mobil Hizmetler bozuk). Kök neden ve düzeltme `VISUAL_REGRESSION_REPORT.md`'de. Worker bu sürümle **V1.2.2**:

- `BANNER = '1N DIGITAL MEDIA | Production Asset Gateway V1.2.2'`, kök `GET /` bunu döner.
- `VERSIONS = { 'v1': immutable, 'v2': immutable, 'rollback-v22': rollback }`. **v1 değişmedi** (immutable; üzerine yazılmadı). **v2 yeni, ayrı, değişmez sürüm** — düzeltilmiş içerik yeni URL'de sunulur (aynı URL altında farklı içerik yok).
- v2 içeriği: minify-only (obfuscation yok → deterministik SHA-256), CSS **level-1** (@media birleştirmesi yok), Ronin **Bx** + **m** kademe binary'leri manifest'e eklendi (fail-closed 404 giderildi).
- `rollback-v22` yeniden kuruldu: Bx/m binary'leri dahil (geri dönüşte de Ronin eksik kalmaz).
- Yol şeması değişmedi: `GET /v2/<yol>` veya `GET /v2/<sha>/<yol>`.

**Testler:** `tests/worker-test.mjs` → **50/50** (v2 Bx servis + v2 home-m5.css + banner V1.2.2 dahil). Determinizm: v2 aynı girdi → aynı SHA-256 (doğrulandı). **Gerçek Cloudflare'de doğrulanamadı** (workers.dev bu ortamdan engelli) → R2'ye `package/1n-production-assets-r2-v2.zip` yüklendikten sonra `scripts/verify-worker.*`.

**R2 yükleme paketi:** `package/1n-production-assets-r2-v2.zip` — **254 gerçek dosya** (v2/ 127 + rollback-v22/ 127, her biri 126 varlık + manifest.json). Bucket köküne çıkarın → anahtarlar `v2/…`, `rollback-v22/…`. **v1/ dokunulmaz** (zaten R2'de, immutable).
