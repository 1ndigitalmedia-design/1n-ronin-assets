// Canlı Wix sayfalarında gerçek yüklenen tüm dış kaynakları yakalar → live-requests.json
const pw = require('/opt/node-tools/node_modules/playwright');
const B = 'https://www.reklam1n.com';
const PAGES = ['/', '/kreatif-produksiyon', '/e-ticaret-yonetimi', '/sosyal-medya', '/reklam-yonetimi', '/ui-ux-tasarim', '/yapay-zeka', '/uygulama-gelistirme', '/kisaca-biz', '/markalar', '/insan-kaynaklari', '/acik-pozisyonlar', '/staj-programlari', '/gizlilik', '/kvkk', '/cerez-politikasi', '/kullanim-kosullari', '/veri-sahibi-basvuru-formu', '/iletisim', '/reklam-ajansi', '/bu-sayfa-yok-xyz'];
const HOSTS = /jsdelivr\.net|raw\.githubusercontent|github\.com|githubusercontent|unpkg|cdnjs|gstatic|googleapis|greensock|gsap/i;
(async () => {
  const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const all = {};
  for (const path of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await ctx.newPage();
    const reqs = new Map();
    pg.on('request', (r) => { const u = r.url(); if (HOSTS.test(u)) { const k = u.split('?')[0]; reqs.set(k, (reqs.get(k) || 0) + 1); } });
    try { await pg.goto(B + path, { waitUntil: 'domcontentloaded', timeout: 60000 }); await pg.waitForTimeout(8000);
      // menüyü aç (logo/A7/intel kaynakları için) — kurumsal ve bağımsız
      const m = await pg.locator('n1-header .n1h-menu, n1-global-header-v1 .n1h-menu').first();
      if (await m.count()) { await m.click().catch(()=>{}); await pg.waitForTimeout(1500); }
    } catch (e) { all[path] = { error: e.message.slice(0, 80) }; await ctx.close(); continue; }
    all[path] = [...reqs.keys()].sort();
    await ctx.close();
  }
  require('fs').writeFileSync('live-requests.json', JSON.stringify(all, null, 1));
  // özet: benzersiz host + SHA
  const flat = [].concat(...Object.values(all).filter(Array.isArray));
  const uniq = [...new Set(flat)].sort();
  const shas = [...new Set(flat.map((u) => (u.match(/1n-ronin-assets@([0-9a-f]+)/) || [])[1]).filter(Boolean))];
  console.log('benzersiz kaynak:', uniq.length, '| SHA:', shas.map((s)=>s.slice(0,7)).join(' '));
  console.log(uniq.map((u) => u.replace('https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@', 'gh@').replace('https://', '')).join('\n'));
})();
