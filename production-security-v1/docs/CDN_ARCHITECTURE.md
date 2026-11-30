# CDN_ARCHITECTURE — Production yayın altyapısı ve maliyet

> **Hiçbir hesap açılmadı, DNS değiştirilmedi, ödeme yapılmadı, hizmet satın alınmadı.** Aşağıdakiler değerlendirme ve sizin onaylamanız gereken adımlardır.

## Hedef mimari: Private kaynak + Production CDN
- **Private kaynak deposu:** özgün JS/HTML/CSS, geliştirme geçmişi, testler, build araçları, belgeler, orijinal medya. Herkese kapalı.
- **Production CDN:** yalnız gerekli, minify/obfuscate edilmiş yayın dosyaları + optimize CSS + gerekli medya + sürüm manifesti. Sabit, sürümlenmiş adresler.

## Seçeneklerin karşılaştırması
| Seçenek | Artı | Eksi | Değerlendirme |
|---|---|---|---|
| **1. Cloudflare R2 + CDN** (önceliğiniz) | Egress (giden trafik) **ücretsiz**; özel alan adı (`assets.reklam1n.com`); Range request, CORS, HTTPS, önbellek; GitHub'dan bağımsız; sabit sürümlü yollar | Hesap + ödeme kartı + DNS (CNAME) kurulumu gerekir; R2 publik bucket/Worker yapılandırması | **Önerilen.** Video/büyük medya ve sürümlü statik dağıtım için uygun. |
| 2. Wix barındırılan Custom Element | Wix içi, ek CDN yok | Wix Custom Element kaynağı **harici URL** ister; Wix kod alanı salt-okunur ve büyük medya/sürümleme için uygun değil | Header/footer için kısmi; tam çözüm değil. |
| 3. Yalnız Production çıktısı içeren ayrı **Public** GitHub + jsDelivr | Bugünkü mekanizmayla aynı, bedava | Kaynak yine Public (obfuscate edilmiş de olsa); "depoyu kapatma" hedefine kısmen aykırı | Geçici/yedek yol olarak uygun; nihai hedef değil. |
| 4. Diğer statik barındırma (Bunny, Fastly, S3+CloudFront, Netlify) | Benzer özellikler | Egress ücretli (S3/CloudFront) ya da ek kurulum | R2 yoksa Bunny.net iyi alternatif (düşük maliyet, range, custom domain). |

## Cloudflare R2 maliyeti (resmi — bu ortam cloudflare.com'a erişemediği için güncel oranı teyit edin)
Bu ortamın ağ politikası `developers.cloudflare.com` ve `www.cloudflare.com` adreslerini engelledi (DNS çözülemedi), bu yüzden fiyatlar **canlı doğrulanamadı**. Belgelenen standart R2 fiyatlandırması (yayın tarihinde teyit edin):
| Kalem | Ücret (belgelenen) |
|---|---|
| Depolama (Standard) | ~**$0,015 / GB-ay** |
| Class A işlem (yazma/liste: PUT, POST, LIST) | ~**$4,50 / milyon** |
| Class B işlem (okuma: GET, HEAD) | ~**$0,36 / milyon** |
| Giden trafik (egress) | **$0 (ücretsiz)** |
| Ücretsiz katman (aylık) | ~10 GB depolama, 1M Class A, 10M Class B |
| Asgari aylık ücret | yok |

### Varsayımsal maliyet örneği (gerçek trafik verisine erişilemedi — kendi trafiğinizle doğrulayın)
Aktif Production ayak izi ≈ **26 MB** (kod + medya). CDN önbelleği sayesinde her ziyaret tüm dosyaları çekmez.
- **Depolama:** 26 MB (+ birkaç sürüm ~100 MB) → ücretsiz katmanın (10 GB) çok altında → **$0**.
- **Okuma (Class B):** ayda 100.000 sayfa gösterimi × ~30 dosya = 3M istek → ücretsiz 10M altında → **$0**. CDN önbelleği gerçek origin isteklerini çok daha aza indirir.
- **Egress:** $0.
- **Sonuç:** bu ölçekte R2 maliyeti pratikte **ücretsiz katman içinde ($0)**. Video trafiği artarsa yalnız depolama/okuma etkilenir, egress yine $0.

## Wix Custom Element uyumu
- R2 publik bucket + özel alan adı HTTPS verir; Custom Element Server URL doğrudan bu adresi kullanır.
- **CORS:** R2 bucket CORS kuralı `access-control-allow-origin: *` (ya da `*.reklam1n.com`) olmalı — mevcut jsDelivr davranışıyla aynı.
- **MIME:** `.js → application/javascript`, `.css → text/css`, `.webp/.mp4/.bin` doğru türlerle sunulmalı (R2 content-type metadata ile).
- **Range Request:** Ronin `.bin` ve `.mp4` için R2 Range destekler (byte-serve) — mevcut davranışı korur.
- **Sabit sürüm:** `/v1/…`, `/v2/…` sürüm klasörleriyle değiştirilemez adresler; eski sürüm geri dönüş için saklanır.

## Hesap / DNS / yetkilendirme — SİZİN yapmanız gerekenler (onaysız yapılmadı)
1. Cloudflare hesabı + R2 etkinleştirme (ödeme kartı; ücretsiz katman için de kart istenebilir).
2. R2 bucket oluştur (örn. `n1-assets`), publik erişim + CORS kuralı.
3. Özel alan adı: `assets.reklam1n.com` için DNS\'te CNAME → R2 public endpoint (alan adı DNS yönetiminizde).
4. API token (yalnızca yükleme için, dar kapsamlı) → **GitHub Actions secret** olarak saklanır; frontend\'e asla girmez.
5. `PRODUCTION_BUILD.md` çıktısını (`dist/v1/`) bucket\'a yükle (aşağıdaki CI ya da `wrangler`/`rclone`).

## Dağıtım akışı (öneri)
```
Private kaynak → node build.mjs → dist/v1 (manifest + sha256)
  → (manuel onay / release) → R2'ye yükle (/v1/…) → verify (200/MIME/CORS/sha256)
  → Wix Server URL + ana sayfa öznitelikleri /v1 tabanına → tek Yayınla
```
GitHub Actions ile otomatikleştirilebilir; ancak **canlı Wix değişimi her zaman manuel onay/release** gerektirir (CI canlıyı onaysız değiştirmez).

## Obfuscation bir erişim kontrolü değildir
Tarayıcıya giden JS/HTML/CSS tamamen gizlenemez. Hedef: kaynak depoyu kapatmak, geliştirme bilgisini kamuya kapatmak, Production kodunun okunmasını zorlaştırmak. **Daha önce Public depodan indirilmiş kopyalar, public fork'lar ve jsDelivr/CDN önbellekleri geçişten sonra kendiliğinden yok olmaz** — bu kalıcı bir gerçektir.
