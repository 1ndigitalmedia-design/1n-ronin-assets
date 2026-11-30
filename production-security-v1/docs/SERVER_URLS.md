# SERVER_URLS — Production geçişi (Cloudflare Worker Gateway)

Üretim tabanı: **`https://1n-production-assets.app-309.workers.dev/v1/`** (Cloudflare Worker `1n-production-assets`, R2 arkası). R2 publik erişimi kapalı; tüm erişim Worker üzerinden. Yol şeması R2 anahtarını korur; iç referanslar aynı sürümde çözülür. `assets.reklam1n.com` **kullanılmıyor** (DNS değişmedi).

> Worker canlı doğrulanana kadar (trafik/performans/güvenilirlik) bu **nihai Production değildir**. Önce R2'ye ZIP yükle → `scripts/verify-worker.sh` → testler.

> **Yalnız Server URL yetmez:** ana sayfada ayrıca `assets-base` ve `ronin-base` öznitelikleri Worker tabanına çevrilir (WIX_DEPLOYMENT §B). Tag Name ve diğer öznitelikler değişmez.

> ### ⚠️ V1.2.2 GÜNCELLEME — `/v1/` → `/v2/`
> V1.2.1 (`/v1/`) gerçek Wix'te görsel regresyona yol açtı (masaüstü Ronin kayıp, mobil Hizmetler bozuk — bkz. `VISUAL_REGRESSION_REPORT.md`). Düzeltme **`/v2/`** sürümüdür. Aşağıdaki tüm adreslerde **`/v1/` yerine `/v2/`** kullanın (ör. `.../workers.dev/v2/wix-global-shell-v1/...`). Yol şemasının geri kalanı aynıdır. `v1/` R2'de immutable olarak kalır (dokunulmaz); `v2/` ayrı yeni sürümdür. Önce `package/1n-production-assets-r2-v2.zip` R2'ye yüklenmeli ve Worker V1.2.2 deploy edilmeli.

## Bağımsız Header / Footer / WhatsApp
```
https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/n1-global-shell-v1-2.js
```
Tag: `n1-global-header-v1` · `n1-global-footer-v1` · `n1-global-floating-v1`

## Kariyer sayfaları
```
https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/pages/n1-career-v4.js
```

## 11 kurumsal sayfa
| Sayfa | Tag | Yeni Server URL |
|---|---|---|
| Ana Sayfa | `n1-site-v1` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/home/n1-site-wix-v663.js` |
| Kreatif Prodüksiyon | `n1-kreatif-produksiyon-v23` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v28/n1-kreatif-produksiyon-v28.js` |
| E-Ticaret Yönetimi | `n1-e-ticaret-yonetimi-v23` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v29/n1-e-ticaret-yonetimi-v29.js` |
| Sosyal Medya | `n1-sosyal-medya-v27` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v32/n1-sosyal-medya-v32.js` |
| Reklam Yönetimi | `n1-reklam-yonetimi-v23` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v28/n1-reklam-yonetimi-v28.js` |
| UI/UX Tasarım | `n1-uiux-tasarim-v28` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v34/n1-uiux-tasarim-v34.js` |
| Yapay Zekâ | `n1-yapay-zeka-v2` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v7/n1-yapay-zeka-v7.js` |
| Uygulama Geliştirme | `n1-uygulama-gelistirme-v2` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v7/n1-uygulama-gelistirme-v7.js` |
| Kısaca Biz | `n1-kisaca-biz-v1` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v5/n1-kisaca-biz-v5.js` |
| Markalar | `n1-markalar-v11` | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-markalar-v15/n1-markalar-v15.js` |
| Yasal (5) | 5 etiket | `https://1n-production-assets.app-309.workers.dev/v1/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` |

## Geri dönüş (rollback-v22, ham V2.2 — Worker üzerinde)
Aynı yollar `https://1n-production-assets.app-309.workers.dev/rollback-v22/` tabanında da barındırılır (ham, minify edilmemiş V2.2). Private sonrası geri dönüş bunu kullanır (ROLLBACK.md).
