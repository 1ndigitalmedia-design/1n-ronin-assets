# PERFORMANCE_COMPARISON — Production ↔ Global Menü V2.2 / V1.4

Referans: canlı V2.2 (orijinal, minify edilmemiş kaynak). Aynı dosya kümesi (allowlist), aynı sıkıştırma (gzip -9).

## Kod yükü (JS + CSS)
| Ölçüt | Canlı (orijinal) | Production (minify + seçici obf) | Değişim |
|---|---|---|---|
| Ham (42 JS + 15 CSS) | 1977 KB | **1574 KB** | **−20%** |
| gzip | 609 KB | **508 KB** | **−16%** |
| JS brotli | 423 KB | **423 KB** | referans |
| Ana sayfa JS (yaklaşık, gzip) | 555 KB | **470 KB** | **−15%** |

**Sonuç:** Production build tel üzerinde **daha küçük** (−16% gzip). 13 modüle eklenen obfuscation (toplam ≈ 11 KB gzip) minification kazancıyla fazlasıyla karşılanıyor → net **iyileşme**, gerileme yok. Bu, §16 kabul koşulunu (kod koruma performansı kötüleştirmemeli) karşılar.

## Parse / execution
- Üretilen JS daha küçük ve mangle edilmiş → parse/compile süresi ham sürümden kısa ya da eşit olmalı.
- Obfuscation **agresif çalışma-zamanı teknikleri içermez** (control-flow flattening, debugger, self-defending yok) → runtime çözümleme maliyeti eklenmez.
- Bu ortamda eşit koşullu gerçek LCP/CLS/TBT/INP ölçümü **yapılamaz** (canlı Wix + gerçek cihaz gerektirir). Tahmini yön: yük küçüldüğü ve runtime maliyeti eklenmediği için metrikler **eşit ya da daha iyi**; **gerçek değerler bir Wix yayını ve fiziksel cihazda doğrulanmalıdır** (kabul listesi).

## İşlevsel eşdeğerlik (ölçülen)
Production build (yeniden yazılmış adresler + minify + obf), canlı sayfa Server URL'leri yerine servis edilerek test edildi (Chromium + WebKit, 1440 ve 390 px):
- Menü: 6 başlık, 3 kart (Başlangıca Dön · A7 Prodüksiyon · 1N Intelligence), platform kartı yok. ✓
- 1N Intelligence → `/intelligence`, A7 yeni sekme. ✓
- Ana sayfa: Hikâyemizin Devamı → /kisaca-biz; **mobilde Ronin `ronin-m5-film.mp4` yüklendi**. ✓
- Bağımsız Header/Footer (İletişim): paket sürüm 1.2.0, Teklif Al yok. ✓
- **0 JS hatası, 0 eksik bağımlılık** (allowlist kapanışı tam). ✓

## Korunan optimizasyonlar
- V1.4 mobil medya optimizasyonları, Ronin 1×/2× kalite politikası, mobil WebP kareler, kaynak yönetimi: **değiştirilmedi** (ilgili modüller yalnız minify, davranış aynı).
- Görsel karşılaştırmada anlamlı tasarım farkı yok (DOM/stil üretimi aynı kod).

## Sınır
Gerçek Wix yayını ve fiziksel cihaz performansı ayrıca doğrulanmalıdır; buradaki sayılar yük (payload) ve işlevsel eşdeğerlik ölçümleridir, saha RUM değil.
