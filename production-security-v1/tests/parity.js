// Production build (dist/v1, assets.reklam1n.com/v1 tabanlı) ↔ canlı V2.2 işlevsel eşdeğerlik.
// Canlı jsDelivr Server URL'leri VE assets.reklam1n.com/v1/* istekleri → dist/v1 içeriği (route.fulfill, aynı https kaynağı → mixed-content yok).
// node parity.js <chromium|webkit> <width>
process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright'); const fs=require('fs'); const pathm=require('path');
const B='https://www.reklam1n.com'; const DIST='/home/user/1n-ronin-assets/production-security-v1/dist/test';
const [,,BR='chromium',WS='1440']=process.argv; const W=+WS; const MOB=W<=1024;
const GH=/^https:\/\/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@[0-9a-f]+\/(.+?)(\?.*)?$/;
const PROD=/^http:\/\/127\.0\.0\.1:8799\/v1\/(?:[0-9a-f]{7,40}\/)?(.+?)(\?.*)?$/;  // Worker benzetimi: /v1/ + opsiyonel <sha>/ soyulur
const MIME={'.js':'application/javascript; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.bin':'application/octet-stream','.svg':'image/svg+xml'};
const IGN=/googleadservices|doubleclick|Cross-origin|Failed to fetch|Load failed|ChunkLoad|notifyEventToEditorApp|Fetch API|Transition|net::ERR|the server responded/i;
function serve(route,rel){const fp=pathm.join(DIST,rel);if(!fs.existsSync(fp))return route.fulfill({status:404,body:'missing '+rel});
  return route.fulfill({status:200,headers:{'content-type':MIME[pathm.extname(fp)]||'application/octet-stream','access-control-allow-origin':'*'},body:fs.readFileSync(fp)});}
(async()=>{const b=await pw[BR].launch(BR==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
 const ctx=await b.newContext(MOB?{viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:BR==='chromium'}:{viewport:{width:W,height:900}});
 const miss=new Set();
 await ctx.route(/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@/,route=>{const m=route.request().url().match(GH);if(!m)return route.continue().catch(()=>{});const rel=m[1];if(!fs.existsSync(pathm.join(DIST,rel)))miss.add(rel);return serve(route,rel).catch(()=>{});});
 await ctx.route(/127\.0\.0\.1:8799\/v1\//,route=>{const m=route.request().url().match(PROD);if(!m)return route.continue().catch(()=>{});const rel=m[1];if(!fs.existsSync(pathm.join(DIST,rel)))miss.add(rel);return serve(route,rel).catch(()=>{});});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>{if(!IGN.test(e.message))errs.push(e.message.slice(0,120));});
 const R={};
 async function go(path){await pg.goto(B+path,{waitUntil:'commit',timeout:60000});await pg.waitForTimeout(MOB?12000:9000);}
 try{await go('/');const m=pg.locator('n1-header .n1h-menu').first();await (MOB?m.tap():m.click());await pg.waitForTimeout(1400);
  R['/']=await pg.evaluate(()=>{const p=document.querySelector('.n1h-panel[data-open]');const items=p?[...p.querySelectorAll('.n1h-main .n1h-item .n1h-txt')].map(t=>t.textContent.trim()):[];
    const cards=p?[...p.querySelectorAll('.n1h-card:not(.n1h-main)')].map(c=>c.className.replace('n1h-card ','')):[];
    return {header:!!document.querySelector('n1-header'),items,cards,intel:(p&&p.querySelector('.n1h-intelcard a')||{}).href,plat:p?p.querySelectorAll('.n1h-plat').length:-1,
      ronin:[...document.querySelectorAll('video')].map(v=>(v.currentSrc||v.getAttribute('src')||'').split('/').pop()).filter(x=>/ronin|film/.test(x)),
      cta:[...document.querySelectorAll('a')].filter(a=>/Hikâyemizin Devamı/.test(a.textContent)).map(a=>a.getAttribute('href')),footer:!!document.querySelector('footer.n1ft')};});
  if(!MOB)await pg.keyboard.press('Escape').catch(()=>{});}catch(e){R['/']={err:e.message.slice(0,90)};}
 try{await go('/reklam-yonetimi');R['/reklam-yonetimi']=await pg.evaluate(()=>({header:!!document.querySelector('n1-header'),footer:!!document.querySelector('footer.n1ft'),h1:(document.querySelector('h1')||{}).textContent}));}catch(e){R['/reklam-yonetimi']={err:e.message.slice(0,90)};}

 try{await go('/iletisim');R['/iletisim']=await pg.evaluate(()=>({gh:!!document.querySelector('n1-global-header-v1'),gf:!!document.querySelector('n1-global-footer-v1'),ver:(window.__n1GlobalShell||{}).version,cta:!!document.querySelector('n1-global-header-v1 .n1h-cta')&&document.querySelector('n1-global-header-v1 .n1h-cta').getBoundingClientRect().width>0}));
  const m2=pg.locator('n1-global-header-v1 .n1h-menu').first();await (MOB?m2.tap():m2.click());await pg.waitForTimeout(1200);
  R['/iletisim'].cards=await pg.evaluate(()=>{const p=document.querySelector('.n1h-panel[data-open]');return p?[...p.querySelectorAll('.n1h-card:not(.n1h-main)')].map(c=>c.className.replace('n1h-card ','')):[];});
 }catch(e){R['/iletisim']={err:e.message.slice(0,90)};}
 console.log(JSON.stringify({br:BR,w:W,R,errs:errs.slice(0,5),miss:[...miss]},null,1));
 await b.close();
})();
