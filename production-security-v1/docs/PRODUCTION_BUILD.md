# PRODUCTION_BUILD — otomatik Production yapım sistemi

Tek komut, tekrar üretilebilir, deterministik. Kaynak: `production-security-v1/build/build.mjs` + `allowlist.json`.

## Komut
```bash
cd production-security-v1/build
node build.mjs --release v1 --prod-base https://assets.reklam1n.com/v1
```
`--no-obf` obfuscation kapatır. Çıktı: `dist/<release>/` + `manifest.json` + `build-report.json`.

## Aşamalar
1. **Allowlist doğrulama** — yalnız canlı transitif kapanıştaki dosyalar; geliştirme kaynağı/test/map/ZIP/anahtar asla girmez.
2. **İç adres yeniden yazma** — tüm `jsdelivr.net/gh/…@<SHA>/` → `--prod-base` (yol korunur). "Sadece Server URL yetmez" bunu çözer.
3. **sourceMappingURL temizliği.**
4. **Minify (terser)** — 2 geçiş, mangle, yorum sil (lisans hariç), debugger kaldır.
5. **Seçici obfuscation** — kritik olmayan özgün mantık modüllerine, uyarlamalı.
6. **CSS opt (clean-css level 2).**
7. **Medya kopyalama** (dönüştürülmez).
8. **SHA-256 manifest** — ham/gzip/brotli + etiket.
9. **Güvenlik son kontrolü** — dist'te jsDelivr adresi / source map kalırsa build BAŞARISIZ.

## Sonuçlar
| Ölçüt | Değer |
|---|---|
| JS dosya | 42 |
| Kod (JS+CSS) | 1977 KB → **1572 KB** (−20%) |
| JS ham / gzip / brotli | 1456 / **483** / **423** KB |
| Obfuscate edilen | 15 özgün mantık modülü |
| Build hatası / sızıntı | 0 / 0 |
| Medya | 57 dosya (değiştirilmeden), dist toplam ~25.9 MB |

## Seçici obfuscation (§12 uyumlu)
Terser mangle zaten tüm yerel adları kısaltır, yorum/boşluk siler. Özel string-array obfuscation ölçüldü; **karar tel maliyetine (gzip mutlak bayt) göre**: kritik olmayan modülde gzip ≤ 4 KB büyürse uygula, aksi halde yalnız minify.
- **Agresif teknikler KAPALI:** debugger tuzağı, DevTools engelleme, self-defending, control-flow flattening, base64 string-array, eval/new Function, sağ-tık engelleme.
- **Perf-kritik yalnız minify:** Ronin, samurai-video, floating, menu-close, header, global-shell, site-wix, menü verisi, kariyer, tüm sayfa içerik dosyaları.
- Obfuscate edilen 15 modül, toplam ek tel maliyeti ≈ **15.4 KB gzip** (sayfalara dağılmış; ana sayfada en çok ~15.4 KB ≈ toplam JS'in %<3'ü):

  - `onizleme.js` +461 B gzip
  - `n1-about-v644.js` +779 B gzip
  - `n1-brands-v625.js` +917 B gzip
  - `n1-contact-cta-v644.js` +815 B gzip
  - `n1-ecosystem-v647-wix.js` +1783 B gzip
  - `n1-footer-v646.js` +816 B gzip
  - `n1-gads-v643.js` +503 B gzip
  - `n1-links-v646.js` +490 B gzip
  - `n1-partners-v617.js` +627 B gzip
  - `n1-sectors-v630.js` +896 B gzip
  - `n1-service-links-v644.js` +385 B gzip
  - `n1-showreel-v628.js` +2406 B gzip
  - `n1-stats-v632.js` +750 B gzip
  - `n1-home-m5.js` +2553 B gzip
  - `n1-m5-build.js` +1618 B gzip

**Dürüst sınır:** obfuscation kaynağı %100 gizlemez; tarayıcıda çalışan JS/HTML/CSS tamamen gizlenemez. Daha önce indirilmiş kopyalar, public fork'lar ve CDN önbellekleri geçişten sonra yok olmaz.

## Source map / geliştirme dosyaları
Allowlist gereği Production'a yalnız yayın dosyaları girer; kaynak, şablon, `.map`, test, log, ZIP, env, Git geçmişi dist'e hiç kopyalanmaz. Source map üretilmez; `sourceMappingURL` silinir (build son kontrolü: 0 sızıntı).

## Deterministiklik ve CI
- Sürüm-kilitli bağımlılıklar (terser 5.36, esbuild 0.24, javascript-obfuscator 4.1.1, clean-css-cli 5.6.3).
- Aynı girdi → aynı SHA-256 manifesti.
- GitHub Actions ile otomatik yapım kurulabilir; **canlı dağıtım manuel onay/release** ile (CI canlı Wix'i onaysız değiştirmez). CI/CD anahtarları yalnız secret yönetiminde; frontend'e girmez.
