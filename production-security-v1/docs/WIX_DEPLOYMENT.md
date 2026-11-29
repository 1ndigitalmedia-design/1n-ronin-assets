# WIX_DEPLOYMENT — Production geçiş paketi (Wix Studio)

> **Wix'te hiçbir Save/Publish yapılmadı.** Bu tablo, Production CDN hazır olduktan ve testler tamamlandıktan sonra (Aşama 7+) **sizin** uygulayacağınız değişikliklerdir. Önce `CDN_ARCHITECTURE.md` hesap adımları, sonra `verify` ile erişilebilirlik.

## Temel ilke
Sadece Server URL değiştirmek **yetmez**: sayfa JS'leri birbirini ve modülleri/medyayı mutlak jsDelivr adresleriyle yükler; depo Private olunca bu adresler kırılır. Production Build bu iç adresleri Production tabanına yeniden yazdığı için, Wix'te girdiğiniz yeni Server URL'nin yüklediği dosya zaten Production'a işaret eder. Ek olarak **ana sayfadaki iki taban özniteliği** Production'a çevrilmelidir.

## A. Server URL değişiklikleri (18 sayfa + bağımsız bileşenler)
Her satır: Tag Name ve diğer öznitelikler **değişmez**. Mevcut (canlı V2.2) → Yeni Production.

| # | Sayfa / Öğe | URL yolu | Tag Name | Mevcut Server URL (canlı) | Yeni Production Server URL |
|---|---|---|---|---|---|
| 1 | Ana Sayfa | `/` | `n1-site-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/home/n1-site-wix-v662.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/home/n1-site-wix-v663.js` |
| 2 | Kreatif Prodüksiyon | `/kreatif-produksiyon` | `n1-kreatif-produksiyon-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v27/n1-kreatif-produksiyon-v27.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v28/n1-kreatif-produksiyon-v28.js` |
| 3 | E-Ticaret Yönetimi | `/e-ticaret-yonetimi` | `n1-e-ticaret-yonetimi-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v28/n1-e-ticaret-yonetimi-v28.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v29/n1-e-ticaret-yonetimi-v29.js` |
| 4 | Sosyal Medya | `/sosyal-medya` | `n1-sosyal-medya-v27` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v31/n1-sosyal-medya-v31.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v32/n1-sosyal-medya-v32.js` |
| 5 | Reklam Yönetimi | `/reklam-yonetimi` | `n1-reklam-yonetimi-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v27/n1-reklam-yonetimi-v27.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v28/n1-reklam-yonetimi-v28.js` |
| 6 | UI/UX Tasarım | `/ui-ux-tasarim` | `n1-uiux-tasarim-v28` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v33/n1-uiux-tasarim-v33.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v34/n1-uiux-tasarim-v34.js` |
| 7 | Yapay Zekâ | `/yapay-zeka` | `n1-yapay-zeka-v2` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v6/n1-yapay-zeka-v6.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v7/n1-yapay-zeka-v7.js` |
| 8 | Uygulama Geliştirme | `/uygulama-gelistirme` | `n1-uygulama-gelistirme-v2` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v6/n1-uygulama-gelistirme-v6.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v7/n1-uygulama-gelistirme-v7.js` |
| 9 | Kısaca Biz | `/kisaca-biz` | `n1-kisaca-biz-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v4/n1-kisaca-biz-v4.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v5/n1-kisaca-biz-v5.js` |
| 10 | Markalar | `/markalar` | `n1-markalar-v11` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-markalar-v14/n1-markalar-v14.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-markalar-v15/n1-markalar-v15.js` |
| 11 | Yasal (5 sayfa) | (mevcut) | 5 etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` |
| 12 | İnsan Kaynakları | `/insan-kaynaklari` | `n1-insan-kaynaklari...` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/pages/n1-career-v4.js` |
| 13 | Açık Pozisyonlar | `/acik-pozisyonlar` | `n1-acik-pozisyonlar...` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/pages/n1-career-v4.js` |
| 14 | Staj Programları | `/staj-programlari` | `n1-staj-programlari...` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/pages/n1-career-v4.js` |
| 15 | İletişim (bağımsız) | `/iletisim` | `n1-global-header-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 16 | İletişim (bağımsız) | `/iletisim` | `n1-global-footer-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 17 | İletişim (bağımsız) | `/iletisim` | `n1-global-floating-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 18 | Akademi (bağımsız) | `/reklam-ajansi` | `n1-global-header-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 19 | Akademi (bağımsız) | `/reklam-ajansi` | `n1-global-footer-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 20 | Akademi (bağımsız) | `/reklam-ajansi` | `n1-global-floating-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 21 | Error 404 (bağımsız) | `error404` | `n1-global-header-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 22 | Error 404 (bağımsız) | `error404` | `n1-global-footer-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| 23 | Error 404 (bağımsız) | `error404` | `n1-global-floating-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js` |

## B. Ana sayfa `<n1-site-v1>` ÖZNİTELİKLERİ (yalnız ana sayfa)
Canlıda ana sayfa iki taban özniteliği taşıyor; Production'da güncellenmeli:

| Öznitelik | Mevcut değer (canlı) | Yeni Production değeri | Not |
|---|---|---|---|
| `assets-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f142fafe5acee6797404d3e08e43d4c634161e3f/wix-full-v1/aktarim-medya/` | `https://assets.reklam1n.com/v1/wix-full-v1/aktarim-medya/` | aktarım-medya |
| `ronin-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@dbd9df187804498a8d5e873ed49c7db5fc0ac06c/wix-v647/media/` | `https://assets.reklam1n.com/v1/wix-v647/media/` | Ronin masaüstü kareleri |
| `code-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@376e9ae1871976102d6e10dbc91c5f2dc68c4332/wix-full-v1/` | **kaldırın** (v663 okumuyor; kalıntı) | zararsız |

Diğer 17 sayfada ve bağımsız Header/Footer/WhatsApp öğelerinde **yazar-tanımlı öznitelik yok** → yalnız Server URL değişir.

## C. Korunacak öznitelikler (değişmez)
Ana sayfada JS varsayılanıyla gelen (öznitelik olarak girili olmayan) `ronin-mobile-base`, `home-base`, `hero-video`, `hero-poster`, `ronin-tier`, `sticky-fix`, `debug`: bunlar Production Build'in yeniden yazdığı gömülü adreslerden gelir; **elle girmeyin**. Hizmet sayfalarında `deps-base`, `cta-href` gibi tanımlı öznitelikler varsa **aynen bırakın** (yalnız Server URL değişir).

## D. Özel Kod / HTML Embed
- **Loader v13.1**, **Menü Kapanış V1.3** (`n1-menu-close-v13.js`): Production'da aynı dosya barındırılır; Özel Kod girişindeki adres Production tabanına çevrilir (SERVER_URLS.md). Müşteri panelleri "Sayfa Yükleniyor Script" girişine **dokunulmaz**.
- İletişim HTML V4 embed: Production'da aynı kaynak; içindeki dış adres varsa Production'a çevrilir (bu pakette embed kaynağı değişmedi).

## E. Benim (kullanıcı) kontrol etmem gereken kısa Wix envanteri
Aşağıdakiler Wix editöründen DOM ile tam görülemedi; yayından önce teyit edin:
1. İletişim, Akademi, 404, KVKK sayfalarındaki bağımsız Header/Footer/WhatsApp öğelerinin **hangi Server URL'de** olduğu (canlıda İletişim/KVKK karışık, Akademi/404 V2.1 — hepsi Production'a alınmalı).
2. Her sayfadaki Custom Element **Attributes** listesi (DOM'da yalnız ana sayfada taban özniteliği görüldü).
3. Özel Kod girişlerinin (Loader, Menü Kapanış) tam adresleri.

## F. Uygulama sırası (KESİNTİSİZ)
`FINAL_REPORT.md` §Kesintisiz Geçiş. Özet: Production CDN hazır+doğrulanmış → testler tamam → bu tabloyu tek oturumda uygula → **tek Yayınla** → canlı kontrol → fiziksel cihaz → eski depoya canlı istek kalmadığını doğrula → **onayınızla** depo Private.
