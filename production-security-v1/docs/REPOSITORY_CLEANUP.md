# REPOSITORY_CLEANUP — depo temizlik sınıflandırması

> **Bu aşamada Public depodan HİÇBİR dosya silinmedi, taşınmadı, yeniden adlandırılmadı; Git geçmişi değiştirilmedi.** Aşağıdaki sınıflandırma ve temizlenmiş kaynak ağacı, izole çalışma ortamında (`production-security-v1/`) hazırlandı. Uygulanması onayınıza bağlıdır.

## Özet
| Metrik | Değer |
|---|---|
| Toplam dosya | **1514** |
| Toplam depo boyutu (çalışma ağacı) | **163.7 MB** (ayrıca `.git` geçmişi ~159 MB) |
| Aktif gerekli dosya (A) | 114 dosya / 26.3 MB |
| Ortak bağımlılık (B) | 6 dosya / 10.1 MB |
| Arşivlenecek (C) | 372 dosya / 73.9 MB |
| Tekrarlanan / SHA-256 özdeş (D) | 93 dosya / 4.5 MB |
| Silme adayı (E) | 914 dosya / 48.2 MB |
| İnceleme gerekli (F) | 15 dosya / 0.6 MB |
| **Temizlik sonrası aktif çekirdek (A+B)** | **36.4 MB** |
| Tekrar grubu (SHA-256) | 100 grup, 204 dosya, ~15.0 MB israf |

Tekrarlar yalnız dosya adına göre değil **SHA-256 içerik özdeşliği** ile belirlendi. Benzer görünen ama farklı işlevli görseller birleştirilmedi (içerik hash'i farklıysa ayrı tutuldu).

## Kategoriler
### A — KEEP ACTIVE (114 dosya, 26.3 MB)
Canlı sitede yüklenen güncel kaynaklar (transitif kapanış). Production Build'in girdisi.

### B — KEEP SHARED (6 dosya, 10.1 MB)
Eski klasörlerde bulunan ama içeriği canlı bir dosyayla SHA-256 özdeş olan ortak kaynaklar:

- `wix-home-v655/media/ronin-m5-film-2x.mp4` — içerik canlı dosyayla SHA-256 özdeş (ortak kaynak)
- `wix-home-v655/media/ronin-m5-film.mp4` — içerik canlı dosyayla SHA-256 özdeş (ortak kaynak)
- `wix-home-v655/site/n1-home-m5.css` — içerik canlı dosyayla SHA-256 özdeş (ortak kaynak)
- `wix-home-v655/media/ronin-m5-poster.webp` — içerik canlı dosyayla SHA-256 özdeş (ortak kaynak)
- `wix-home-v655/modules/n1-home-m5.js` — içerik canlı dosyayla SHA-256 özdeş (ortak kaynak)
- `wix-home-v655/modules/n1-m5-build.js` — içerik canlı dosyayla SHA-256 özdeş (ortak kaynak)

### C — ARCHIVE (372 dosya, 73.9 MB)
Eski sürümler, önceki tasarımlar, geçmiş raporlar, kök Ronin denemeleri — **geri dönüş için saklanmalı** (arşiv deposu, `BACKUP_AND_ARCHIVE.md`). En büyük 10:

- 8.6 MB — `wix-v647/media/ronin-Bx-v67-b.bin`
- 5.0 MB — `wix-v647/media/ronin-Bx-v67-a.bin`
- 4.9 MB — `ronin-d-v3.bin`
- 4.9 MB — `ronin-d.bin`
- 4.9 MB — `wix-global-stability-v13/test-media/ronin-m5-film-1.5x.mp4`
- 3.5 MB — `wix-home-v650/media/ronin-mv2-g-b.bin`
- 3.3 MB — `wix-home-v649/media/ronin-tv-v1-b.bin`
- 3.1 MB — `wix-v647/media/ronin-m-v63-b.bin`
- 2.4 MB — `wix-home-v649/media/ronin-mv-v1-b.bin`
- 2.3 MB — `wix-home-v650/media/ronin-mv2-gl-b.bin`

### D — DUPLICATE (93 dosya, 4.5 MB)
Başka bir yolda kanonik kopyası olan SHA-256 özdeş dosyalar. En büyük 8:

- 0.3 MB — `wix-global-shell-v1/screenshots/raw/shell-iletisim-390-chromium-full.png`
- 0.2 MB — `wix-career-v1/screenshots/insan-kaynaklari-mobil-webkit-full.png`
- 0.2 MB — `wix-career-v1/screenshots/staj-programlari-mobil-webkit-full.png`
- 0.2 MB — `wix-mobile-performance-v14/media/stills/contact-sheets/sheet-sosyal-final.jpg`
- 0.2 MB — `wix-global-shell-v1/screenshots/bagimsiz-header-menu-mobil.png`
- 0.1 MB — `wix-global-shell-v1/screenshots/bagimsiz-header-menu-masaustu.png`
- 0.1 MB — `wix-career-v1/screenshots/staj-programlari-mobil-webkit.png`
- 0.1 MB — `wix-career-v1/screenshots/insan-kaynaklari-mobil-webkit.png`

### E — DELETE CANDIDATE (914 dosya, 48.2 MB)
Güncel sistemle ilişkisiz, yeniden üretilebilir: QA ekran görüntüleri, test çıktıları, log dosyaları, ara build çıktıları. **Silme ÖNERİSİ** — henüz silinmedi. En büyük 10:

- 1.43 MB — `wix-global-menu-v12/screenshots/chromium-masaustu-hizmetler-acik.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 1.08 MB — `wix-global-menu-v12/screenshots/webkit-masaustu-hizmetler-acik.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.90 MB — `wix-global-menu-v12/screenshots/chromium-tablet-yatay-hizmetler-acik.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.60 MB — `wix-global-menu-v12/screenshots/webkit-tablet-yatay-hizmetler-acik.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.47 MB — `wix-global-shell-v1/screenshots/v21/menu-tablet-yeni.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.46 MB — `wix-global-shell-v1/screenshots/v22/menu-tablet.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.46 MB — `wix-global-shell-v1/screenshots/v21/menu-tablet-eski.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.45 MB — `wix-global-shell-v1/screenshots/raw/shell-iletisim-1024-chromium-full.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.45 MB — `wix-global-shell-v1/qa/live/akademi-mobil.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)
- 0.41 MB — `wix-global-shell-v1/screenshots/birlesik-iletisim-tablet.png` (yeniden üretilebilir test/QA/log/ekran çıktısı)

### F — REVIEW REQUIRED (15 dosya, 0.6 MB)
Güvenli sınıflandırılamayan / kapsam dışı. Tamamı `n1-intelligence/` (Intelligence Dashboard kaynağı — KAPSAM DIŞI, dokunulmadı; depo Private olunca ifşa kapanır).

## Önemli uyarılar
- **Git geçmişi:** normal `git rm` ile silinen dosyalar geçmişte kalır; depo boyutu küçülmez ve sırlar (yoksa da) geçmişte durur. Geçmişi yeniden yazmak (örn. `git filter-repo`) **ayrı, riskli** bir işlemdir — kendiliğinden uygulanmadı. Önerilen yol: temiz geçmişli **yeni Private aktif depo** (bkz. `CDN_ARCHITECTURE.md` / `FINAL_REPORT.md` depo stratejisi).
- Tam dosya-bazında liste (her dosya + kategori + gerekçe): `production-security-v1/inventory/classification.json`.
- Bu aşamada **hiçbir dosya silinmedi** — yalnız aday ağacı ve sınıflandırma hazırlandı.
