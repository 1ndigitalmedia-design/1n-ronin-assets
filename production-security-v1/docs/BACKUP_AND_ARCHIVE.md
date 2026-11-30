# BACKUP_AND_ARCHIVE — yedekleme ve arşiv planı

## 1. Başlangıç noktası: canlı Global Menü V2.2
Güvenli başlangıç noktası kaydedildi: **commit `2a124f9`** (Server URL'ler), **`f7b29c2`** (header v16 + menü verisi v17). Dal: `production-security-v1` (V2.2 üzerine). Bu, geçişte sorun olursa dönülecek "bilinen iyi" durumdur.

## 2. Geri yüklenebilir yedek (DOĞRULANDI)
Araç: `production-security-v1/scripts/backup.sh` → `git bundle` (tüm erişilebilir geçmiş + dallar tek dosyada).
- Üretilen bundle: **139 MB**, 1514 dosya + V2.2 kaynak + canlı modüller (`wix-full-v1`) + Ronin medya (`wix-v647`, `wix-home-v656`).
- **Geri yükleme testi yapıldı:** bundle temiz klonlandı, HEAD `2c26eca`, tüm dosyalar ve canlı kaynaklar erişilebilir. **Yedek gerçekten geri yüklenebilir.**
- Çalıştırma: `bash production-security-v1/scripts/backup.sh ~/1n-backups`
- **Not:** bu ortam sığ klon (`.git/shallow`, 1 sınır commit) olduğu için `--all` yerine `--branches HEAD` kullanılır; 136 erişilebilir commit yedeklenir. Tam derin geçmiş yedeği GitHub tarafında (depo zaten orada) ya da bir derin klondan alınmalıdır.

## 3. Kaydedilen canlı durum (geri dönüş için)
`ROLLBACK.md` ve `WIX_DEPLOYMENT.md` içinde:
- Canlı Server URL'leri (18 sayfa + bağımsız bileşenler).
- Tag Name değerleri.
- Ana sayfa Attributes (`assets-base @f142faf`, `ronin-base @dbd9df1`).
- Bağımlı kaynak adresleri (`LIVE_DEPENDENCY_MAP.md`).
- Loader V13.1, Menü Kapanış V1.3 sürümleri.
- Güncel dal + commit SHA.
- V2.2 / V2.1 / V2 / V1.4 geri dönüş kaynakları.

## 4. Arşiv deposu önerisi
Eski sürümler, geçmiş tasarımlar, QA çıktıları ve raporlar (REPOSITORY_CLEANUP kategorileri C, D, E; ~126 MB) aktif projeden ayrılmalı ama **silinmemeli**.
- Önerilen **ayrı Private arşiv deposu**: `1n-ronin-archive` (önerdiğiniz ad). İçine mevcut deponun tam bir anlık görüntüsü (bundle) + eski sürüm klasörleri.
- **Gereksiz GitHub depo çoğaltması yapılmadı** — arşiv yalnız siz onaylayınca oluşturulur.
- Arşiv **Private** olmalı (içindeki her şey, Intelligence kaynağı dahil, kapalı kalır). **Yeni bir Public depoya yüklenmez.**
- Arşivdeki hassas bilgiler de korunur (güvenlik taraması temiz çıktı; yine de Private tutulur).

## 5. Private geçişten SONRA geri dönüş güvencesi
Depo Private olunca eski Public jsDelivr adresleri **çalışmayı durdurur**. Bu yüzden geri dönüş planı yalnız onlara dayanamaz:
- Çalışan V2.2 sürümünün **ham bir kopyası Production CDN'de ayrı bir klasörde** (`/rollback-v22/`) tutulur.
- Private geçişi **yalnız** bu Production geri-dönüş kopyası + arşiv bundle'ı doğrulandıktan ve **açık onayınızdan** sonra yapılır.
