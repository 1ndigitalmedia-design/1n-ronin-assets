// Canlı Custom Element özniteliklerini DOM'dan okur (Wix kurulum paketi için tam değerler) → live-attrs.json
const pw=require('/opt/node-tools/node_modules/playwright'); const B='https://www.reklam1n.com';
const TARGETS={'/':['n1-site-v1'],'/reklam-yonetimi':['n1-reklam-yonetimi-v23'],'/kisaca-biz':['n1-kisaca-biz-v1'],'/markalar':['n1-markalar-v11'],'/gizlilik':['n1-gizlilik-politikasi-v1'],'/iletisim':['n1-global-header-v1','n1-global-footer-v1','n1-global-floating-v1'],'/reklam-ajansi':['n1-global-header-v1','n1-global-footer-v1'],'/insan-kaynaklari':['n1-insan-kaynaklari-v1']};
(async()=>{const b=await pw.chromium.launch();const out={};
for(const [path,tags] of Object.entries(TARGETS)){
 const ctx=await b.newContext({viewport:{width:1440,height:900}});const pg=await ctx.newPage();
 try{await pg.goto(B+path,{waitUntil:'domcontentloaded',timeout:45000});await pg.waitForTimeout(7000);}catch(e){out[path]={error:e.message.slice(0,60)};await ctx.close();continue;}
 out[path]=await pg.evaluate((tags)=>{const r={};for(const t of tags){const els=[...document.querySelectorAll(t)];r[t]=els.map(el=>{const a={};for(const at of el.attributes)if(!/^(id|class|style)$/.test(at.name))a[at.name]=at.value;return a;});}
  // sayfadaki TÜM custom element etiketleri + kaynak script'leri
  r.__allTags=[...new Set([...document.querySelectorAll('*')].map(e=>e.tagName.toLowerCase()).filter(n=>/^n1-/.test(n)))];
  return r;},tags);
 await ctx.close();}
require('fs').writeFileSync('live-attrs.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
})();
