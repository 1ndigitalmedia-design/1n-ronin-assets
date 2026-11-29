# SERVER_URLS — Production geçişi (kopyalanabilir)

Üretim tabanı (ÖRNEK — henüz oluşturulmadı): `https://assets.reklam1n.com/v1/`. Alan adı/hesap hazır olmadan bu adresler **canlı değildir** (bkz. `CDN_ARCHITECTURE.md` hesap adımları). Yol şeması canlı depo yapısını korur; böylece tüm iç referanslar aynı sürümde çözülür.

> Bu geçişte **yalnız Server URL alanı** değişmez — ana sayfada ek olarak `assets-base` ve `ronin-base` **öznitelikleri** de Production'a çevrilir (WIX_DEPLOYMENT.md §Öznitelikler). Tag Name ve diğer öznitelikler değişmez.

## Bağımsız Header / Footer / WhatsApp (tek Server URL)
```
https://assets.reklam1n.com/v1/wix-global-shell-v1/n1-global-shell-v1-2.js
```
Tag Name: `n1-global-header-v1` · `n1-global-footer-v1` · `n1-global-floating-v1`

## Kariyer sayfaları
```
https://assets.reklam1n.com/v1/wix-global-shell-v1/pages/n1-career-v4.js
```

## 11 kurumsal sayfa
| Sayfa | Tag Name | Yeni Production Server URL |
|---|---|---|
| Ana Sayfa | `n1-site-v1` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/home/n1-site-wix-v663.js` |
| Kreatif Prodüksiyon | `n1-kreatif-produksiyon-v23` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v28/n1-kreatif-produksiyon-v28.js` |
| E-Ticaret Yönetimi | `n1-e-ticaret-yonetimi-v23` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v29/n1-e-ticaret-yonetimi-v29.js` |
| Sosyal Medya | `n1-sosyal-medya-v27` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v32/n1-sosyal-medya-v32.js` |
| Reklam Yönetimi | `n1-reklam-yonetimi-v23` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v28/n1-reklam-yonetimi-v28.js` |
| UI/UX Tasarım | `n1-uiux-tasarim-v28` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v34/n1-uiux-tasarim-v34.js` |
| Yapay Zekâ | `n1-yapay-zeka-v2` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v7/n1-yapay-zeka-v7.js` |
| Uygulama Geliştirme | `n1-uygulama-gelistirme-v2` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v7/n1-uygulama-gelistirme-v7.js` |
| Kısaca Biz | `n1-kisaca-biz-v1` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v5/n1-kisaca-biz-v5.js` |
| Markalar | `n1-markalar-v11` | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-markalar-v15/n1-markalar-v15.js` |
| Yasal (5 sayfa) | 5 mevcut etiket | `https://assets.reklam1n.com/v1/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` |

## Ortak (bileşenlerin kendiliğinden yüklediği; Wix'e girilmez ama Production'da barındırılmalı)
`modules/n1-header-v16.js`, `site/n1-site-markup-v17.js`, `wix-full-v1/modules/*`, `wix-v647/media/ronin-Bd-v67-*.bin`, `wix-home-v656/*` (mobil), `wix-mobile-performance-v14/media/stills/*`, `wix-studyo-v1/.../n1-inner-responsive-v6.css`, `wix-global-stability-v13/n1-menu-close-v13.js` — hepsi Production tabanı altında aynı yolda.

