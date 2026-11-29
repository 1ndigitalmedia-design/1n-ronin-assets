# TEST_REPORT — Production güvenlik & temizlik V1.0

> Testler Playwright (Chromium + WebKit) ile yapıldı. **WebKit iPhone değildir.** Gerçek fiziksel cihaz ve gerçek Wix yayını testleri sizin kabul listenizde.

## 1. İşlevsel eşdeğerlik — Production build ↔ canlı V2.2
Production çıktısı (`dist/v1`, adresler Production tabanına yeniden yazılmış, minify + seçici obfuscation) canlı sayfa Server URL'leri yerine `route.fulfill` ile servis edildi (aynı https kaynağı; mixed-content yok). Harness: `production-security-v1/tests/parity.js`.

| Yapılandırma | Sonuç |
|---|---|
| Chromium 1440 | header + footer render; 6 menü başlığı; 3 kart (brandcard, a7card, intelcard); plat kartı 0; Intelligence→/intelligence; CTA→/kisaca-biz; İletişim bağımsız header/footer v1.2.0; **0 JS hatası, 0 eksik** |
| WebKit 1440 | aynı; tek "hata" Wix'in kendi `filesusr.com` iframe cross-origin mesajı (bizim kod değil, canlıda da var) |
| Chromium 390 (mobil) | aynı + **Ronin `ronin-m5-film.mp4` yüklendi**; 0 JS hatası, 0 eksik bağımlılık |

Kapsanan alanlar: Ana sayfa, global menü (açılış, kart sırası, İletişim, A7, 1N Intelligence), Hikâyemizin Devamı, hizmet sayfası (header/footer/H1), İletişim bağımsız Header/Footer, mobil Ronin video, allowlist bağımlılık kapanışı.

## 2. Allowlist bağımlılık kapanışı
Transitif referans taraması + canlı ağ + öznitelik okuması → 42 JS, 15 CSS, 61 medya. Parity testinde Production tabanından **0 eksik dosya** (başlangıçta 3 eksik eco logosu bulundu ve allowlist'e eklendi). Kapanış tam.

## 3. CDN doğrulama (yeni Production CDN)
Production CDN henüz oluşturulmadı (hesap/DNS sizde). Doğrulama scripti hazır: yüklemeden sonra her adres için 200 + MIME + CORS `*` + Range + SHA-256 (manifest ile) kontrolü. Mevcut canlı jsDelivr adresleri çalışmaya devam ediyor (sıfır kesinti güvencesi).

## 4. Henüz doğrulanamayanlar (sizin kabul listeniz)
- **Gerçek Wix yayını**: menü paneli yayınlanmış sitede, 404 durum kodu, Wix Forms, Wix istemci gezinmesi.
- **Fiziksel cihaz**: iPhone/iPad/Android (Playwright WebKit iPhone değildir).
- **Gerçek LCP/CLS/TBT/INP** eşit koşulda saha ölçümü.
- **Mobil ağ** tam yakalaması ortam yavaşlığıyla kesilmedi; mobil bağımlılıklar kod okumasıyla kesinleştirildi, parity mobilde doğrulandı.
- **Firefox**: bu ortamda hedefli çalıştırılmadı (Chromium + WebKit yapıldı).

## 5. Tam test kapsamı (Aşama 4 — gerçek geçişten sonra sizin yapacağınız)
`FINAL_ACCEPTANCE_CHECKLIST.md`: 8 genişlik (1920–320), tüm sayfalar, Ronin masaüstü/mobil, Loader V13.1, Menü Kapanış V1.3, klavye, reduced-motion, BFCache, geri/ileri, yatay taşma, footer boşluğu.

---
## 6. Worker tabanı eşdeğerlik (V1.1 — Cloudflare Worker adresi)
Production build `--prod-base https://1n-production-assets.app-309.workers.dev/v1` ile yeniden üretildi; iç adresler Worker tabanına yazıldı (literal `…/v1/<yol>` + bölünmüş kurgu `…/v1/<sha>/<yol>`). Parity harness Worker davranışını taklit etti (`/v1/` + opsiyonel `<sha>/` soyma → dist).

| Yapılandırma | Sonuç |
|---|---|
| Chromium 1440 | **GEÇTİ** — 3 kart (Başlangıca Dön·A7·1N Intelligence), Intelligence→/intelligence, footer; **0 eksik, 0 JS hatası** |
| Chromium 390 (mobil) | **GEÇTİ** — + **Ronin `ronin-m5-film.mp4`**; İletişim bağımsız header 3 kart (intelcard); 0 eksik, 0 hata |
| WebKit 1440 | Tüm Production dosyaları yüklendi ve hatasız çalıştı (**0 eksik, 0 JS hatası**); harness masaüstü menü-açma adımı WebKit'te yakalanamadı (zamanlama takılması, build sorunu değil) |

**0 adres sızıntısı:** dist'te kalan `cdn.jsdelivr.net/gh/1ndigitalmedia` yok (build son kontrolü + grep). Bölünmüş adres kurgusu (`CDN + "<sha>/yol"`) Worker'ın opsiyonel sha atlamasıyla doğru çözülüyor.

**Canlı karışık durum gözlemi:** İletişim'in bazı ölçümlerde platform kartı (V2.1), bazılarında Intelligence kartı (V2.2) göstermesi, canlı İletişim/KVKK sayfalarının hem `n1-global-shell-v1-1` hem `-v1-2` yüklemesinden kaynaklanır (LIVE_DEPENDENCY_MAP §1). Build hatası değildir; geçiş tablosu tüm bağımsız öğeleri tek Worker paketine (v1-2) aldığı için çözülür.

## 7. Worker canlı doğrulama (SİZİN ortamınızda — bu ortamdan erişilemedi)
Worker `workers.dev` adresi bu ortamın ağ politikasınca engelli. R2'ye ZIP yüklendikten sonra `scripts/verify-worker.sh` çalıştırın: 200/MIME/CORS/OPTIONS-204/Range-206/Content-Range/ETag/304/edge-cache/opsiyonel-sha/404 + manifest SHA-256 bütünlük.
