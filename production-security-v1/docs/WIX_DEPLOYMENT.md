# WIX_DEPLOYMENT — Production geçiş paketi (Worker Gateway)

> **Wix'te Save/Publish yapılmadı.** Worker R2'ye yüklenip doğrulandıktan sonra sizin uygulayacağınız tablo.

## A. Server URL değişiklikleri
Tag Name ve diğer öznitelikler değişmez. Taban: `https://1n-production-assets.app-309.workers.dev/v1/`.


> ### ⚠️ V1.2.2 — `/v1/` yerine `/v2/` kullanın
> V1.2.1 (`/v1/`) gerçek Wix'te görsel regresyon yarattı (masaüstü Ronin kayıp, mobil Hizmetler bozuk). Düzeltilmiş sürüm **`/v2/`**. Aşağıdaki tablolardaki tüm "Yeni (Worker)" adreslerinde `/v1/` → **`/v2/`** değiştirin. Sayfa yolları/dosya adları aynı kalır. Önce Worker V1.2.2 deploy + `package/1n-production-assets-r2-v2.zip` R2'ye yüklenir. Kök neden ve kanıt: `VISUAL_REGRESSION_REPORT.md`. **Ana sayfa `assets-base`/`ronin-base` öznitelikleri de `/v2/` tabanına çevrilmeli** (bu belgede §B).
| # | Sayfa / Öğe | URL yolu | Tag Name | Mevcut (canlı V2.2) | Yeni (Worker) |
|---|---|---|---|---|---|
| 1 | Ana Sayfa | `/` | `n1-site-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/home/n1-site-wix-v662.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/home/n1-site-wix-v663.js` |
| 2 | Kreatif Prodüksiyon | `/kreatif-produksiyon` | `n1-kreatif-produksiyon-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v27/n1-kreatif-produksiyon-v27.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v28/n1-kreatif-produksiyon-v28.js` |
| 3 | E-Ticaret Yönetimi | `/e-ticaret-yonetimi` | `n1-e-ticaret-yonetimi-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v28/n1-e-ticaret-yonetimi-v28.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v29/n1-e-ticaret-yonetimi-v29.js` |
| 4 | Sosyal Medya | `/sosyal-medya` | `n1-sosyal-medya-v27` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v31/n1-sosyal-medya-v31.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v32/n1-sosyal-medya-v32.js` |
| 5 | Reklam Yönetimi | `/reklam-yonetimi` | `n1-reklam-yonetimi-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v27/n1-reklam-yonetimi-v27.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v28/n1-reklam-yonetimi-v28.js` |
| 6 | UI/UX Tasarım | `/ui-ux-tasarim` | `n1-uiux-tasarim-v28` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v33/n1-uiux-tasarim-v33.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v34/n1-uiux-tasarim-v34.js` |
| 7 | Yapay Zekâ | `/yapay-zeka` | `n1-yapay-zeka-v2` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v6/n1-yapay-zeka-v6.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v7/n1-yapay-zeka-v7.js` |
| 8 | Uygulama Geliştirme | `/uygulama-gelistirme` | `n1-uygulama-gelistirme-v2` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v6/n1-uygulama-gelistirme-v6.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v7/n1-uygulama-gelistirme-v7.js` |
| 9 | Kısaca Biz | `/kisaca-biz` | `n1-kisaca-biz-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v4/n1-kisaca-biz-v4.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v5/n1-kisaca-biz-v5.js` |
| 10 | Markalar | `/markalar` | `n1-markalar-v11` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-markalar-v14/n1-markalar-v14.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-markalar-v15/n1-markalar-v15.js` |
| 11 | Yasal (5) | (mevcut) | 5 etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` |
| 12 | İnsan Kaynakları | `/insan-kaynaklari` | ilgili etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/pages/n1-career-v4.js` |
| 13 | Açık Pozisyonlar | `/acik-pozisyonlar` | ilgili etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/pages/n1-career-v4.js` |
| 14 | Staj Programları | `/staj-programlari` | ilgili etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/pages/n1-career-v4.js` |
| 15 | İletişim (bağımsız) | `/iletisim` | `n1-global-header-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 16 | İletişim (bağımsız) | `/iletisim` | `n1-global-footer-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 17 | İletişim (bağımsız) | `/iletisim` | `n1-global-floating-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 18 | Akademi (bağımsız) | `/reklam-ajansi` | `n1-global-header-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 19 | Akademi (bağımsız) | `/reklam-ajansi` | `n1-global-footer-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 20 | Akademi (bağımsız) | `/reklam-ajansi` | `n1-global-floating-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 21 | Error 404 (bağımsız) | `error404` | `n1-global-header-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 22 | Error 404 (bağımsız) | `error404` | `n1-global-footer-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 23 | Error 404 (bağımsız) | `error404` | `n1-global-floating-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |

## B. Ana sayfa `<n1-site-v1>` ÖZNİTELİKLERİ (yalnız ana sayfa)
| Öznitelik | Mevcut (canlı) | Yeni (Worker) |
|---|---|---|
| `assets-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f142fafe5acee6797404d3e08e43d4c634161e3f/wix-full-v1/aktarim-medya/` | `https://1n-production-assets.app-309.workers.dev/v1/wix-full-v1/aktarim-medya/` |
| `ronin-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@dbd9df187804498a8d5e873ed49c7db5fc0ac06c/wix-v647/media/` | `https://1n-production-assets.app-309.workers.dev/v1/wix-v647/media/` |
| `code-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@376e9ae1871976102d6e10dbc91c5f2dc68c4332/wix-full-v1/` | **kaldırın** (v663 okumuyor) |

Diğer 17 sayfa + bağımsız öğelerde yazar-tanımlı öznitelik yok → yalnız Server URL.

## C. Korunacaklar
Hizmet sayfalarındaki `deps-base`, `cta-href` ve tanımlı diğer öznitelikler **aynen** kalır. JS varsayılanıyla gelen tabanlar (ronin-mobile-base, home-base, hero-video...) Worker'a yeniden yazıldığı için elle girilmez.

## D. Önce
1. R2'ye `package/1n-production-assets-r2.zip` yükle (R2 anahtarları `v1/…` ve `rollback-v22/…`).
2. `bash scripts/verify-worker.sh` → geçmeli.
3. Testler (TEST_REPORT §Worker) + fiziksel cihaz.
4. Bu tabloyu tek oturumda uygula → **tek Yayınla**.
