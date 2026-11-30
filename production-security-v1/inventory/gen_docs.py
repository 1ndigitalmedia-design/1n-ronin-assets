import json,os
os.chdir('/home/user/1n-ronin-assets'); D='production-security-v1'
cl=json.load(open(D+'/inventory/classification.json'))
lr=json.load(open(D+'/inventory/live-resources.json'))
dd=json.load(open(D+'/inventory/dedup.json'))
br=json.load(open(D+'/build/build-report.json'))
mn=json.load(open(D+'/dist/v1/manifest.json'))
attrs=json.load(open(D+'/inventory/live-attrs.json'))
# ---------- LIVE_DEPENDENCY_MAP ----------
L=['# LIVE_DEPENDENCY_MAP — canlı bağımlılık haritası (29 Kasım 2026)','',
'Kaynak: canlı `www.reklam1n.com` sayfalarında gerçek ağ istekleri (Playwright) + Custom Element özniteliklerinin DOM okuması + güncel sayfa/modül JS\'lerinin **transitif** referans taraması. Yalnız ana JS dosyalarına bakılmadı; eski klasörlerdeki ortak kaynaklar da izlendi.','',
'## 1. Canlı sürüm durumu (ÖNEMLİ — görev bilgisinden güncel)',
'| Sayfa grubu | Canlı sürüm |','|---|---|',
'| Ana sayfa, 7 hizmet, Kısaca Biz, Markalar, 5 yasal, 3 kariyer (18 sayfa) | **V2.2** — header v16 + menü verisi v17 `@f7b29c2`, sayfa JS `@2a124f9`. Temiz. |',
'| İletişim, KVKK | **Karışık** — hem `n1-global-shell-v1-1.js` (V2.1 `@f661795`) hem `n1-global-shell-v1-2.js` (V2.2 `@2a124f9`) yükleniyor. Bir öğe V2.2\'ye, diğeri V2.1\'e işaret ediyor. |',
'| Akademi (/reklam-ajansi), 404 | **V2.1** — bağımsız Header hâlâ `n1-global-shell-v1-1.js` + header v15 `@6df38aa` + markup v16 `@9bbcefd`. V2.2\'ye GÜNCELLENMEMİŞ. |',
'',
'**Sonuç:** 18 ana sayfa V2.2\'de; İletişim/KVKK/Akademi/404\'teki bağımsız Header/Footer öğeleri karışık ya da V2.1\'de. Bu çift yükleme, bileşenin çift-header koruması (`data-n1-gs-skip`) sayesinde görünür bir hata üretmiyor ama gereksiz. Production geçişi bu öğelerin **tamamını** tek Production paketine taşıdığı için karışıklık çözülür. Temel sürüm: **V2.2 (`2a124f9`)**.','',
'## 2. Canlı depo kaynakları (jsDelivr GitHub) ve sabit commit\'leri',
'Toplam %d benzersiz canlı depo kaynağı. Klasör/commit kümeleri:'%len(lr['repo_live']),'',
'| Klasör (sabit commit) | İçerik | Canlı rol |','|---|---|---|',
'| `wix-global-shell-v1` @`2a124f9` / @`f7b29c2` | V2.2 sayfa JS, paket v1.2, kariyer v4, header v16, menü verisi v17 | Global menü + sayfa kabukları |',
'| `wix-full-v1` @`d24fa37` | Ana sayfa & hizmet modülleri: `ronin-hero-v67`, `ronin-type-v613`, `n1-samurai-video`, `n1-showreel`, `n1-stats`, `n1-sectors`, `n1-service-links`, `n1-ecosystem`, `n1-about`, `n1-brands`, `n1-contact-cta`, `n1-gads`, `n1-partners`, `n1-footer`, `n1-floating-controls`, `n1-links`, `n1-video-band`, `gsap-vault`, `onizleme`, `n1-site-base-v1.css`, aktarım-medya | İçerik modülleri (masaüstü) |',
'| `wix-v647` @`dbd9df1` | Ronin MASAÜSTÜ kare paketi `ronin-Bd-v67-{a0,a,b}.bin` + `ronin-v67-poster-Bd.webp` | Ronin masaüstü animasyonu |',
'| `wix-home-v656` @`f97db8e` | Ronin MOBİL: `n1-m5-build.js`, `n1-home-m5.js`, `n1-home-m5.css`, `ronin-m5-film.mp4`, `ronin-m5-film-2x.mp4`, `ronin-m5-poster.webp` | Ana sayfa mobil hero |',
'| `wix-mobile-performance-v14` @`274e02b` | Hizmet sayfası mobil WebP kareleri (stills) | Mobil V1.4 kareler |',
'| `wix-studyo-v1` @`09612df` | `n1-inner-responsive-v6.css` | İç sayfa duyarlı CSS |',
'| `wix-global-stability-v13` @`bb6ebc7` | `n1-menu-close-v13.js` | Menü Kapanış V1.3 (Özel Kod) |',
'',
'## 3. Üçüncü taraf (bizim depoda değil — olduğu gibi kalır)',
'- **GSAP 3.13.0** — cdnjs: `gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js`, `Flip.min.js`.',
'- **Wix platformu** — parastorage: react 18.3.1, react-dom 18.3.1, lodash, requirejs.',
'- **Fontlar** — Google Fonts (gstatic): Barlow, Barlow Condensed, Montserrat (woff2).',
'',
'## 4. Canlı Custom Element öznitelikleri (DOM\'dan okundu) — Wix geçişi için kritik',
'Kodun gömülü varsayılanları ile Wix\'te **yazar-tanımlı** öznitelikler farklı olabilir. Canlı durum:','',
'| Sayfa / Öğe | Yazar-tanımlı öznitelik | Değer (canlı) | Not |',
'|---|---|---|---|',
'| Ana sayfa `<n1-site-v1>` | `assets-base` | `@f142faf/wix-full-v1/aktarim-medya/` | aktarım-medya tabanı |',
'| | `ronin-base` | `@dbd9df1/wix-v647/media/` | Ronin masaüstü kare tabanı |',
'| | `code-base` | `@376e9ae/wix-full-v1/` | **KALINTI — v663 bunu okumuyor** (modül tabanı JS\'te `@d24fa37` gömülü). Zararsız; Production\'da kaldırılabilir. |',
'| Diğer 17 sayfa + bağımsız Header/Footer | (yazar-tanımlı öznitelik YOK) | — | JS gömülü varsayılanları kullanılıyor |',
'',
'**Gömülü (JS içi) varsayılan tabanlar** (öznitelik olmadığında) — depo Private olunca KIRILIR, Production\'da yeniden yazılmalı:',
'- Ana sayfa modül tabanı `B.code` = `@d24fa37/wix-full-v1/` (gömülü, öznitelik değil).',
'- Ana sayfa mobil tabanı `B.home` = `@f97db8e/wix-home-v656/` (gömülü).',
'- Mobil kare tabanı (hizmet) = `@274e02b/wix-mobile-performance-v14/` (gömülü).',
'',
'## 5. "Sadece Server URL yetmez" — taşınması gereken iç adresler',
'Her sayfa JS\'i, DİĞER dosyaları mutlak jsDelivr `@SHA` adresleriyle yükler (header, menü verisi, modüller, medya). Depo Private olunca bu adreslerin tamamı kırılır. Production Build (`PRODUCTION_BUILD.md`) bu adreslerin HEPSİNİ tek Production tabanına yeniden yazar. Yalnız Wix\'teki Server URL alanını değiştirmek YETMEZ; ayrıca ana sayfada `assets-base` ve `ronin-base` öznitelikleri Production tabanına çevrilmeli (`WIX_DEPLOYMENT.md`).','',
'## 6. Doğrulanamayanlar',
'- Mobil ağ yakalaması (ronin-m5 video, stills) ortam yavaşlığı nedeniyle tam tamamlanamadı; mobil bağımlılıklar **kod okumasıyla** (gömülü `B.home`, mobil kare tabanı) kesin belirlendi ve dosyalar depoda doğrulandı. Gerçek mobil cihazda son doğrulama kabul listesinde.',
'- Wix editöründeki Attributes/Özel Kod ayarlarının tamamı DOM\'dan görünür değildir; ana sayfa öznitelikleri DOM\'dan okundu, kalan öğelerde yazar-tanımlı öznitelik görülmedi. Teyit için kısa Wix envanter listesi: `WIX_DEPLOYMENT.md`.',
]
open(D+'/docs/LIVE_DEPENDENCY_MAP.md','w').write('\n'.join(L)+'\n')
print('LIVE_DEPENDENCY_MAP yazıldı')
