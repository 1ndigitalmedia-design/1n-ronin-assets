# FINAL_ACCEPTANCE_CHECKLIST — nihai kabul

## Hazırlık aşaması (bu dalda — DURUM)
| # | Koşul | Durum |
|---|---|---|
| 1 | Mevcut canlı site korunuyor | ✅ dokunulmadı |
| 2 | Eski CDN (jsDelivr) adresleri çalışıyor | ✅ |
| 3 | GitHub deposu izinsiz Private yapılmadı | ✅ |
| 4 | Dosyalar kalıcı silinmedi | ✅ |
| 5 | Git geçmişi değiştirilmedi, force push yok | ✅ |
| 6 | Wix bağlantısı korunuyor | ✅ dokunulmadı |
| 7 | Kaynak envanteri tamamlandı | ✅ |
| 8 | Transitif bağımlılıklar belirlendi | ✅ 42 JS, 15 CSS, 61 medya kapanış |
| 9 | Güvenlik taraması tamamlandı | ✅ 0 bulgu (çalışma ağacı + geçmiş) |
| 10 | Gereksiz dosyalar sınıflandırıldı | ✅ A–F + dedup |
| 11 | Temiz kaynak ağacı hazırlandı (allowlist) | ✅ |
| 12 | Geri yüklenebilir yedek | ✅ git bundle, klonla doğrulandı |
| 13 | Production Build hazır | ✅ tek komut |
| 14 | Minification uygulandı | ✅ −20% ham, −16% gzip |
| 15 | Seçici obfuscation performansça doğrulandı | ✅ 13 modül, net gzip iyileşme |
| 16 | Source map Production'dan çıkarıldı | ✅ 0 sızıntı |
| 17 | Production paketi yalnız gerekli dosyalar | ✅ allowlist |
| 18 | Otomatik build sistemi hazır | ✅ |
| 19 | Yeni CDN altyapısı seçildi | ✅ R2 önerisi |
| 20 | CDN maliyetleri | ⚠️ belgelenen; canlı doğrulanamadı (cloudflare.com engelli) |
| 21 | Yeni CDN kaynakları erişilebilir | ⛔ **engel: hesap/DNS sizde** (CDN_ARCHITECTURE §Hesap) |
| 22 | V1.4 mobil optimizasyonları korundu | ✅ |
| 23 | Ronin animasyonu korundu | ✅ masaüstü bin + mobil m5 video parity'de |
| 24 | Global Menü V2.2 korundu | ✅ parity: 3 kart, platform yok |
| 25 | Header/Footer tasarımı korundu | ✅ |
| 26 | Kariyer sayfaları korundu | ✅ |
| 27 | Sayfa içerikleri korundu | ✅ |
| 28 | Intelligence / müşteri panelleri korundu | ✅ dokunulmadı |
| 29 | Reklam takip kodları değişmedi | ✅ |
| 30 | Hedefli testler tamamlandı | ✅ Chromium+WebKit, masaüstü+mobil |
| 31 | Performans karşılaştırması | ✅ |
| 32 | Wix kurulum paketi hazır | ✅ |
| 33 | Geri dönüş planı hazır | ✅ |
| 34 | Gerçek ortamda doğrulanmayanlar belirtildi | ✅ (aşağıda) |

## Canlı geçiş aşaması (SİZİN — onayınızla, henüz yapılmadı)
| # | Adım | Onay |
|---|---|---|
| A | Cloudflare R2 hesabı + bucket + CORS + DNS (assets.reklam1n.com) | ⛔ onayınız |
| B | `dist/v1` yüklendi + verify (200/MIME/CORS/Range/SHA-256) | ⛔ |
| C | Tam test matrisi (1920–320) + fiziksel cihaz | ⛔ |
| D | WIX_DEPLOYMENT tablosu uygulandı + tek Yayınla | ⛔ onayınız (Wix Publish) |
| E | Canlı kontrol + eski depoya canlı istek YOK doğrulandı | ⛔ |
| F | Production geri-dönüş kopyası + arşiv bundle doğrulandı | ⛔ |
| G | **Depo Private** | ⛔ **açık onayınız** |
| H | Private sonrası yeniden test | ⛔ |
| I | Onaylı temizlik + arşivleme | ⛔ onayınız |

## Gerçek ortamda doğrulanmayanlar (sizin kabul testiniz)
- Gerçek Wix yayını (menü paneli, 404 durum kodu, Wix Forms, istemci gezinmesi).
- Fiziksel iPhone/iPad/Android (Playwright WebKit iPhone değildir).
- Gerçek LCP/CLS/TBT/INP saha ölçümü.
- Production CDN'in gerçek erişilebilirliği (hesap kurulmadan test edilemez).
- Cloudflare güncel fiyatları (ortam engeli).
- Firefox hedefli testleri (bu turda Chromium+WebKit yapıldı).
