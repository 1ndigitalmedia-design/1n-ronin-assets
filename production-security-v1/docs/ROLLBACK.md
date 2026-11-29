# ROLLBACK — Production geçişi geri dönüşü

Her satır bağımsız. Production'a geçtikten sonra sorun olursa, Wix'te ilgili Custom Element Server URL'sini (ve ana sayfada özniteliklerini) aşağıdaki **mevcut canlı (V2.2)** değerlere geri alıp Yayınla.

## 1. Server URL geri dönüşü (canlı V2.2 = bugün çalışan)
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
| Bağımsız Header/Footer/WhatsApp | 3 etiket | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@2a124f910dd62638eaa85c8456b8435b17c28d2a/wix-global-shell-v1/n1-global-shell-v1-2.js` |

## 2. Ana sayfa öznitelik geri dönüşü
| Öznitelik | Geri dönüş değeri |
|---|---|
| `assets-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@f142fafe5acee6797404d3e08e43d4c634161e3f/wix-full-v1/aktarim-medya/` |
| `ronin-base` | `https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@dbd9df187804498a8d5e873ed49c7db5fc0ac06c/wix-v647/media/` |

## 3. Kritik: eski Public depo Private yapıldıktan SONRA geri dönüş
Private'tan sonra geri dönüş **yalnız eski Public jsDelivr adreslerinin çalışacağı varsayımına dayanamaz** (Private repo jsDelivr'den servis edilmez). Bu yüzden:
- **Eski çalışan V2.2 sürümünün bir kopyası Production CDN'de de tutulur** (ayrı bir sürüm klasörü, örn. `/rollback-v22/`), ham/değiştirilmemiş hâliyle. Geri dönüş bu Production kopyasına yapılır.
- Alternatif: depo Private yapılmadan önce, V2.2 anlık görüntüsü ayrı bir **arşiv deposuna** (bkz. `BACKUP_AND_ARCHIVE.md`) ve Production CDN'e yüklenir.
- Private geçişi **yalnız** bu çift geri-dönüş yolu doğrulandıktan ve sizin açık onayınızdan sonra yapılır.

## 4. Önceki sürümler (depoda, silinmedi)
V2.1: `wix-global-shell-v1/n1-global-shell-v1-1.js` @`f661795`. V2: `@144d964`. V1.4: `@36a24d3`. Tam kurtarma dalı: `sitewide-mobile-fix-20261126` @`f97db8e`.
