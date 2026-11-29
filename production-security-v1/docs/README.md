# production-security-v1 — 1N Production Security & Repository Cleanup V1.0

Global Menü V2.2 (`2a124f9`) üzerine kurulu izole hazırlık dalı. **Canlı siteye hiçbir şey uygulanmadı.**

## Önce okunacaklar
1. **FINAL_REPORT.md** — 10 maddelik özet, yapılacak hesap/Wix işlemleri.
2. **FINAL_ACCEPTANCE_CHECKLIST.md** — nihai kabul ve Private geçiş koşulları.
3. **WIX_DEPLOYMENT.md** / **SERVER_URLS.md** — Server URL + öznitelik tabloları (kopyalanabilir). **ROLLBACK.md** — geri dönüş.

## Belgeler (14)
| Belge | İçerik |
|---|---|
| FINAL_REPORT | Türkçe özet rapor |
| SECURITY_AUDIT | sır taraması (çalışma ağacı + git geçmişi): 0 bulgu |
| LIVE_DEPENDENCY_MAP | canlı bağımlılıklar, sabit commit'ler, öznitelikler, canlı sürüm durumu |
| REPOSITORY_CLEANUP | A–F sınıflandırma, dedup, boyutlar (silme YOK) |
| BACKUP_AND_ARCHIVE | geri yüklenebilir yedek + arşiv planı |
| PRODUCTION_BUILD | build sistemi, minify + seçici obfuscation |
| CDN_ARCHITECTURE | R2 vs alternatifler, maliyet, hesap/DNS adımları |
| PERFORMANCE_COMPARISON | yük/performans karşılaştırması |
| TEST_REPORT | işlevsel eşdeğerlik + doğrulanamayanlar |
| WIX_DEPLOYMENT / SERVER_URLS / ROLLBACK | geçiş paketi, adresler, geri dönüş |
| FINAL_ACCEPTANCE_CHECKLIST | kabul kriterleri |

## Klasörler
| Yol | İçerik |
|---|---|
| `build/` | `build.mjs` (Production yapım), `allowlist.json` (canlı kapanış), `build-report.json`, `measure-obf.mjs` |
| `dist/v1/` | Production çıktısı (minify+obf, SHA-256 manifest) — `assets.reklam1n.com/v1` tabanlı |
| `dist/test/` | localhost tabanlı test build'i |
| `inventory/` | canlı ağ/öznitelik yakalama, dedup, sınıflandırma, bağımlılık kapanışı (JSON) |
| `security/` | secretlint + git-geçmişi tarayıcı çıktıları (0 bulgu) |
| `tests/` | `parity.js` (eşdeğerlik), `serve.js` |
| `scripts/` | `backup.sh` (doğrulanmış git-bundle yedeği) |
| `qa-*.json` | parity ve performans ham sonuçları |

## Yeniden üretim
```bash
cd production-security-v1/build && node build.mjs --release v1 --prod-base https://assets.reklam1n.com/v1
node parity.js chromium 1440   # tests/ içinden
bash scripts/backup.sh ~/1n-backups
```

## Kesin kurallar (bu dalda uygulandı)
Public depo Private yapılmadı · dosya silinmedi · Git geçmişi değiştirilmedi · force push yok · branch/tag silinmedi · main'e merge yok · Wix Save/Publish yok · DNS/ödeme/anahtar işlemi yok. Canlı istekler ve jsDelivr adresleri çalışıyor.
