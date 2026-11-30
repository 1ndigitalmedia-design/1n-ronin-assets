# ROLLBACK — Production (Worker) geri dönüşü

## 1. Worker → canlı V2.2 (bugün çalışan jsDelivr)
| Sayfa / Öğe | Tag | Geri dönüş Server URL |
|---|---|---|
| Ana Sayfa | `n1-site-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/home/n1-site-wix-v662.js` |
| Kreatif Prodüksiyon | `n1-kreatif-produksiyon-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v27/n1-kreatif-produksiyon-v27.js` |
| E-Ticaret Yönetimi | `n1-e-ticaret-yonetimi-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v28/n1-e-ticaret-yonetimi-v28.js` |
| Sosyal Medya | `n1-sosyal-medya-v27` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v31/n1-sosyal-medya-v31.js` |
| Reklam Yönetimi | `n1-reklam-yonetimi-v23` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v27/n1-reklam-yonetimi-v27.js` |
| UI/UX Tasarım | `n1-uiux-tasarim-v28` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v33/n1-uiux-tasarim-v33.js` |
| Yapay Zekâ | `n1-yapay-zeka-v2` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v6/n1-yapay-zeka-v6.js` |
| Uygulama Geliştirme | `n1-uygulama-gelistirme-v2` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v6/n1-uygulama-gelistirme-v6.js` |
| Kısaca Biz | `n1-kisaca-biz-v1` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v4/n1-kisaca-biz-v4.js` |
| Markalar | `n1-markalar-v11` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f661795b75a011f8e882930df64a20f60a863cba/wix-global-shell-v1/sites/pages/wix-markalar-v14/n1-markalar-v14.js` |
| Yasal (5) | 5 etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/sites/pages/wix-yasal-sayfalar-v5/n1-yasal-sayfalar-v5.js` |
| Kariyer (3) | 3 etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/pages/n1-career-v4.js` |
| Bağımsız (3) | 3 etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` |

Ana sayfa öznitelikleri: `assets-base`=`https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f142fafe5acee6797404d3e08e43d4c634161e3f/wix-full-v1/aktarim-medya/`, `ronin-base`=`https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@dbd9df187804498a8d5e873ed49c7db5fc0ac06c/wix-v647/media/`.

## 2. Private sonrası geri dönüş (jsDelivr çalışmaz)
Depo Private olunca eski jsDelivr adresleri servis edilmez. Bu yüzden **ham V2.2 kopyası Worker'da** `https://1n-production-assets.app-309.workers.dev/rollback-v22/` tabanında tutulur. Geri dönüş Server URL'leri (Worker):

| Sayfa / Öğe | Worker geri dönüş (ham V2.2) |
|---|---|
| Ana Sayfa | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/home/n1-site-wix-v662.js` |
| Kreatif Prodüksiyon | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-kreatif-produksiyon-v27/n1-kreatif-produksiyon-v27.js` |
| E-Ticaret Yönetimi | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-e-ticaret-yonetimi-v28/n1-e-ticaret-yonetimi-v28.js` |
| Sosyal Medya | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-sosyal-medya-v31/n1-sosyal-medya-v31.js` |
| Reklam Yönetimi | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-reklam-yonetimi-v27/n1-reklam-yonetimi-v27.js` |
| UI/UX Tasarım | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-uiux-tasarim-v33/n1-uiux-tasarim-v33.js` |
| Yapay Zekâ | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-yapay-zeka-v6/n1-yapay-zeka-v6.js` |
| Uygulama Geliştirme | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-uygulama-gelistirme-v6/n1-uygulama-gelistirme-v6.js` |
| Kısaca Biz | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-kisaca-biz-v4/n1-kisaca-biz-v4.js` |
| Markalar | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/sites/pages/wix-markalar-v14/n1-markalar-v14.js` |
| Bağımsız (3) | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/n1-global-shell-v1-2.js` |
| Kariyer (3) | `https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-global-shell-v1/pages/n1-career-v4.js` |

Ana sayfa öznitelikleri (Worker geri dönüş): `assets-base`=`https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-full-v1/aktarim-medya/`, `ronin-base`=`https://1n-production-assets.app-309.workers.dev/rollback-v22/wix-v647/media/`.

`rollback-v22` paketi **minify/obfuscate edilmemiş** ham V2.2 koddur (davranış birebir aynı), yalnız adresleri Worker'a yazılmıştır. ZIP'te `rollback-v22/…` olarak gelir.

## 3. Yedek
`scripts/backup.sh` (git bundle, geri yükleme doğrulandı). Private geçişi yalnız bu + Worker rollback-v22 doğrulandıktan ve **açık onayınızdan** sonra.


---

## V1.2.2 notu — geri dönüş hedefleri
- **Birincil geri dönüş (değişmedi):** yukarıdaki jsDelivr @`f661795…` V2.2 adresleri — bugün çalışan, görsel regresyonsuz canlı sürüm. En güvenli geri dönüş budur.
- **Worker `rollback-v22` sürümü:** V1.2.2 paketinde yeniden kuruldu ve artık Ronin **Bx/m** binary'lerini de içerir (eski rollback-v22'de bunlar eksikti; geri dönüşte masaüstü Ronin yine kaybolurdu — V1.2.2 ile giderildi). `ROLLBACK_ENABLED=1` ile açılır.
- **`/v2/` zaten düzeltme sürümüdür**; `/v2/`'de sorun görülürse birincil jsDelivr geri dönüşüne (V2.2) dönün. `/v1/` görsel regresyonlu olduğu için geri dönüş hedefi DEĞİLDİR.
