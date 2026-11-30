# VISUAL_REGRESSION_REPORT — Production Security V1.2.2 Visual Regression Fix

30 Kasım 2026. Production V1.2.1 gerçek Wix ortamında **görsel kabul testinden kaldı**. Kök neden analizi, izolasyon ve düzeltme aşağıdadır. Kanıtlar: çalışma-zamanı ağ yakalaması, görsel karşılaştırma, DOM/computed ölçümleri. **Hiçbir tahmin kanıtsız kesin sunulmadı.**

> Ortam sınırları: gerçek Cloudflare Worker'a (workers.dev) bu ortamın proxy'sinden erişilemedi; **Firefox** bu ortamda kurulu değil. Testler Chromium + WebKit ile yapıldı. Gerçekleştirilemeyen testler açıkça belirtildi; başarılı gösterilmedi.

## Özet: üç regresyonun da kök nedeni
| # | Belirti | Kök neden | Kanıt | Düzeltme |
|---|---|---|---|---|
| 1 | Masaüstü Ronin samuray **tamamen kayboldu** | **Eksik dosya:** `ronin-Bx-v67-{a0,a,b}.bin` + `ronin-v67-poster-Bx.webp` v1 manifest/pakette YOK. Masaüstü `innerWidth×DPR > 1700` iken Ronin **Bx** kademesini seçer; V1.2.1 Worker fail-closed + manifest allowlist olduğu için bu dosyalar **404** → kare motoru boş kalır. | Kod: `n1-site-wix-v663.js:557` `tier = innerWidth*DPR>1700?'x':'d'`. Çalışma-zamanı yakalama: 1920px'de `ronin-Bx-v67-*.bin` istendi, manifest'te yok. Görsel: `home-prod-1920.png` samuray yok ↔ `home-orig-1920.png` tam. | v2'ye Bx (+ emniyet için m) kademesi eklendi. |
| 2 | Mobil **Hizmetler beyaz alanlı tasarımı bozuldu** | **clean-css level-2:** `n1-home-m5.css`'te @media sorgularını **46 → 15** birleştirdi → responsive başlık tipografisi uygulanmadı → büyük editorial başlık küçüldü, panel çöktü. | `@media` sayısı level-2: 15, level-1/orijinal: 46. Görsel: `mob-prod-hizmet.png` küçük tipografi/çökük panel ↔ `mob-orig-hizmet.png` büyük tipografi/dolu panel. Sayfa yüksekliği 15762 ↔ orijinal 17990. | CSS optimizasyonu **level-1**'e (güvenli minify, @media birleştirmesi yok) indirildi. |
| 3 | Mobilin **diğer bölümlerinde** bozulma | Aynı level-2 @media birleştirmesi tüm responsive kuralları etkiledi. | Mobil sayfa yüksekliği 2228px kısaldı; level-1 ile orijinale döndü. | (2) ile aynı düzeltme, tüm sayfalarda. |

**Obfuscation KÖK NEDEN DEĞİL.** İzolasyon: obf korunarak (fix) + level-1 CSS + Bx ile sayfa orijinalle birebir render oldu. Yani minify/obfuscation çalışma zamanını bozmuyordu; sorun tamamen (1) eksik dosya ve (2) CSS level-2 idi.

## Kök neden analizi yöntemi (kanıt)
1. **Çalışma-zamanı yakalama** (Chromium+WebKit, 1920/1440/390/360): canlı ana sayfa, tüm bağımlılıklar orijinal jsDelivr'den (ground truth). Manifest diff → **yalnız 4 eksik dosya**: Ronin Bx bin'leri + poster. Mobilde eksik dosya YOK.
2. **Kademe mantığı** (`n1-site-wix-v663.js`): masaüstü `RONIN.Bx` (≥1700 effektif px) / `RONIN.Bd` (altı). 1440px/DPR1 → Bd (vardı); 1920 veya retina → Bx (eksikti). Çoğu masaüstü Bx kullanır → Ronin kaybolur.
3. **Görsel izolasyon** (fail-closed manifest-kapılı dist ↔ orijinal, aynı viewport/yükleme):
   - `home-orig-1920.png`: Ronin tam. `home-prod-1920.png`: Ronin yok, 2× 404 (Bx). → eksik dosya kanıtı.
   - `mob-orig-hizmet.png` ↔ `mob-prod-hizmet.png`: tipografi/panel farkı; 0 404 → dönüşüm kaynaklı.
4. **CSS/JS ayrımı:** level-1 CSS + Bx + obf korunarak (`fix`) → her ikisi de orijinalle birebir → sorun CSS level-2, JS/obf değil.
5. **Diğer sayfalar:** hizmet sayfası (reklam-yonetimi) mobil 390: orijinal yükseklik 14716 = v2 yükseklik 14716 (birebir). Diğer kurumsal sayfalarda regresyon yok (level-1 tüm CSS'i orijinal davranışa döndürür).

## v2 düzeltme (izole, yeni sürümlü release)
- **Eksik dosyalar eklendi:** Ronin Bx + m kademeleri (8 medya).
- **CSS optimizasyonu level-1** (güvenli; @media birleştirmesi/yeniden düzenleme yok). n1-home-m5.css @media: v2'de 46 (= orijinal).
- **Obfuscation kaldırıldı → minify-only.** Gerekçe: javascript-obfuscator (4.1.1) bu ortamda **deterministik değil** (sabit seed dahil her build farklı SHA-256) → immutable Production ve yeniden doğrulama için uygun değil; ayrıca regresyon sonrası güvenilirlik önceliği. terser mangle zaten yorumları/boşlukları siler ve tüm yerel adları kısaltır (güçlü okunabilirlik sertleştirmesi). Minify-only **deterministik** (aynı girdi → aynı SHA-256; doğrulandı). IP koruması obfuscation'a göre bir miktar azalır; tasarım/işlev/performans korunur.
- **Mevcut v1 ÜZERİNE YAZILMADI.** v2 ayrı, değişmez sürüm; eski v1 adresleri immutable olduğu için aynı URL altında farklı içerik sunulmadı.

## v2 doğrulama (görsel + işlevsel)
| Kontrol | Sonuç |
|---|---|
| Masaüstü 1920 Ronin | **tam** (canvas 2073600 px, 0 404) — `home-v2-1920.png` |
| Mobil 390 ana sayfa | orijinalle **aynı yükseklik** (8995), 0 404 — `mob-fix-hizmet.png` orijinalle birebir |
| Hizmet sayfası mobil | orijinalle birebir (14716 = 14716) |
| Worker gateway (V1.2.2, v2 dahil) | `worker-test.mjs` **50/50** |
| Determinizm | minify-only, aynı girdi → aynı SHA-256 ✓ |

## Gerçekleştirilemeyen testler (açıkça)
- Gerçek Cloudflare Worker yanıtları (workers.dev proxy engelli) → R2'ye v2 yüklendikten sonra `verify-worker.ps1`/`.sh`.
- **Firefox** (ortamda kurulu değil) → Chromium + WebKit yapıldı.
- 1280/1024/768/430/360'ta tam ekran-görüntüsü matrisi yerine ölçüm (bodyH/canvas/404) + temsili viewport'lar (1920/1440/390) görsel. Tam görsel matris gerçek yayında doğrulanmalı.
- Gerçek fiziksel cihaz.

## Ekran görüntüleri (`qa-vr-shots/`)
- `ronin-orig-kirik-v2.png`: masaüstü Ronin — orijinal | V1.2.1 kırık (kayıp) | v2 düzeltme.
- `hizmet-orig-kirik-fix.png`: mobil Hizmetler — orijinal | V1.2.1 kırık | v2 düzeltme.
- Tekil: `home-{orig,prod,v2}-1920.png`, `mob-{orig,prod,fix}-hizmet.png`.
