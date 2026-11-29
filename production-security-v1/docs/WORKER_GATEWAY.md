# WORKER_GATEWAY — Cloudflare Worker + R2 Production Asset Gateway

Worker: `1n-production-assets` · `https://1n-production-assets.app-309.workers.dev` · R2 binding `ASSETS_BUCKET` → bucket `1n-production-assets` (Standard, EEUR) · **R2 Public Access: KAPALI** (erişim yalnız Worker). DNS/nameserver değişmedi; `assets.reklam1n.com` kullanılmıyor.

> Worker **henüz nihai Production değil.** Önce trafik kapasitesi, performans ve güvenilirlik doğrulanacak.

## 1. Yol şeması (R2 anahtar yapısı)
```
GET /<sürüm>/<yol>                 → R2 anahtarı: <sürüm>/<yol>
GET /<sürüm>/<40hex-sha>/<yol>     → R2 anahtarı: <sürüm>/<yol>   (SHA segmenti atlanır)
```
- Sürümler: **`v1`** (Production, minify+obf), **`rollback-v22`** (ham V2.2 geri dönüş).
- **SHA atlama ZORUNLU.** Sayfa JS'lerinin bir kısmı adresi `CDN + "<sha>/yol"` biçiminde kurar (örn. menü verisi, footer, markalar veri dosyası). Bu yüzden isteğe `/v1/<sha>/yol` girebilir. Gateway ilk segmentten sonra 7–40 hex bir segment görürse **atlamalı** ve aynı R2 nesnesine çözmeli. Aksi halde bu dosyalar 404 verir ve menü/footer kırılır.

## 2. Worker'ınızda olması gerekenler (mevcut V1.0 ile karşılaştırın)
Referans uygulama: **`production-security-v1/worker/worker.js`**. Mevcut Worker'ınız (sürüm `f98ee036`) aşağıdakileri karşılamıyorsa **güncelleyin** (ayrı teslim — canlı Worker'a bu ortamdan erişilemedi, kodu siz yayınlayacaksınız):

| Gereksinim | Neden |
|---|---|
| **Opsiyonel `<sha>/` segmentini atla** | Bölünmüş adres kurgusu; yoksa menü verisi/footer/markalar 404 |
| **MIME türleri** (`.js→application/javascript`, `.css→text/css`, `.webp`, `.mp4`, `.bin→application/octet-stream`, `.woff2`, `.svg`, `.json`) | Wix Custom Element ve tarayıcı doğru yorumlasın. R2 nesnesinde content-type yoksa uzantıdan ata |
| **CORS** (`Access-Control-Allow-Origin`, `OPTIONS` preflight 204) | Wix sayfası (reklam1n.com) çapraz kaynak yükler |
| **Range Request** (`.bin`, `.mp4` → 206 + `Content-Range` + `Accept-Ranges: bytes`) | Ronin kare paketi ve mobil video byte-serve |
| **ETag** (R2 `httpEtag`) + **304** (`If-None-Match`) | Önbellek doğrulama, tekrar indirmeyi azalt |
| **Cache-Control: immutable** (`max-age=31536000`) | Sürümlü adresler değişmez; tarayıcı+edge önbelleği |
| **Edge cache** (`caches.default`, sha normalize edildikten sonra) | R2 okuma ve gecikmeyi azalt |
| **Yalnız GET/HEAD/OPTIONS**, bilinmeyen sürüm/`..` → 404 | Güvenlik |

## 3. Production paketi uyumu
`node build.mjs --prod-base https://1n-production-assets.app-309.workers.dev/v1` ile üretilen paket:
- 42 JS, 15 CSS, 61 medya. Tüm iç jsDelivr adresleri Worker tabanına yeniden yazıldı (**0 sızıntı**: dist'te kalan `cdn.jsdelivr.net/gh/1ndigitalmedia` yok).
- Literal URL'ler → `…/v1/<yol>`; bölünmüş kurgu → `…/v1/<sha>/<yol>` (Worker sha'yı atlar).
- Yerel benzetimde (Worker davranışı taklit: `/v1/` + opsiyonel `<sha>/` soyma) Chromium+WebKit, masaüstü+mobil parity: menü 3 kart, Intelligence→/intelligence, mobil Ronin m5 video, **0 JS hatası, 0 eksik** (TEST_REPORT).

## 4. R2'ye yükleme (manuel panel)
**`package/1n-production-assets-r2.zip`** (50 MB, 330 dosya). Kök klasörler R2 anahtar öneki:
```
v1/wix-global-shell-v1/...        v1/wix-full-v1/...       v1/wix-v647/media/*.bin  ...
rollback-v22/wix-global-shell-v1/...                       ...
```
- R2 panelinden ZIP içeriğini **bucket köküne** çıkarın; anahtarlar `v1/…` ve `rollback-v22/…` olmalı.
- R2 panelde ZIP açılmıyorsa `v1/` ve `rollback-v22/` klasörlerini `wrangler r2 object put` / `rclone` ile yükleyin (CDN_ARCHITECTURE komut örnekleri).
- Content-Type: R2 çoğu türü uzantıdan atar; Worker zaten eksikse uzantıdan tamamlıyor.

## 5. Free plan ve maliyet değerlendirmesi
**Workers Free: günlük 100.000 istek.** workers.dev adresinde **her istek bir Worker çağrısıdır** (edge cache Worker'ı atlamaz; atlamak için özel alan adı + Cache Rules gerekir).
- Bir sayfa ~30 dosya yükler. Tarayıcı önbelleği (immutable, 1 yıl) sayesinde **tekrar ziyaretler ~0 istek**.
- İlk (soğuk) ziyaret ≈ 30 çağrı. 100.000 ÷ 30 ≈ **günde ~3.300 soğuk sayfa yükü** (tarayıcı önbelleği olmadan en kötü hâl). Gerçekte tekrar ziyaret + önbellekle efektif kapasite çok daha yüksek.
- **Trafik bunu aşarsa:** (a) özel alan adı + Cache Rules → edge cache Worker'ı atlar, çağrı sayısı düşer; ya da (b) Workers Paid ($5/ay, 10M istek/ay). **Satın alma yapılmadı — kararı siz verin.**

**R2 işlem maliyeti:** Class B (GET) ~$0.36/milyon, ücretsiz 10M/ay. Edge+tarayıcı önbelleğiyle origin R2 okumaları minimumda. Önbelleksiz en kötü 90M/ay ≈ $32/ay; önbellekle pratikte ücretsiz katman içinde. Depolama ~54 MB (iki sürüm) → ücretsiz 10 GB altında. Egress $0. (Resmi oranlar bu ortamdan doğrulanamadı — CDN_ARCHITECTURE.)

## 6. Önbellek stratejisi
- **Sürümlü + değişmez:** `/v1/…` ve `/rollback-v22/…` adresleri asla değişmez → `Cache-Control: public, max-age=31536000, immutable`. Yeni sürümde yeni yol (`/v2/…`), eski yol geri dönüş için kalır.
- **Edge:** Worker `caches.default`'a yazar (sha normalize edilmiş anahtarla; sha'lı/sha'sız istek aynı edge girişini paylaşır).
- **Tarayıcı:** immutable sayesinde tekrar ziyaret ağ isteği üretmez.
- **Geçersiz kılma:** sürüm klasörü değiştiğinden purge gerekmez; acil durumda Cloudflare cache purge.

## 7. Doğrulama
R2 yüklemesinden sonra **sizin ortamınızda**: `bash scripts/verify-worker.sh` — 200/MIME/CORS/OPTIONS/Range/206/ETag/edge-cache/opsiyonel-sha/404 + manifest ile SHA-256 bütünlük. (Worker'a bu ortamdan erişilemediği için burada çalıştırılamadı.)
