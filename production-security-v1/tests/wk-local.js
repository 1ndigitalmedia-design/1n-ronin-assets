process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright');
(async()=>{for(const BR of ['webkit','chromium']){for(const W of [1440,390]){
 const b=await pw[BR].launch();const ctx=await b.newContext(W<=1024?{viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:BR==='chromium'}:{viewport:{width:W,height:900}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,90)));
 await pg.goto('http://127.0.0.1:8799/testpage.html',{waitUntil:'domcontentloaded',timeout:30000});
 await pg.waitForSelector('n1-global-header-v1[data-ready]',{timeout:20000}).catch(()=>{});
 await pg.waitForTimeout(2000);
 const m=pg.locator('n1-global-header-v1 .n1h-menu').first();
 await (W<=1024?m.tap():m.click()).catch(e=>errs.push('click:'+e.message.slice(0,40)));
 await pg.waitForTimeout(1200);
 const r=await pg.evaluate(()=>{const p=document.querySelector('.n1h-panel[data-open]');return {ver:(window.__n1GlobalShell||{}).version,hdr:!!document.querySelector('n1-global-header-v1'),ft:!!document.querySelector('n1-global-footer-v1'),ftReady:!!document.querySelector('n1-global-footer-v1[data-ready]'),cards:p?[...p.querySelectorAll('.n1h-card:not(.n1h-main)')].map(c=>c.className.replace('n1h-card ','')):null,items:p?[...p.querySelectorAll('.n1h-main .n1h-item .n1h-txt')].map(t=>t.textContent.trim()).length:0,intel:(p&&p.querySelector('.n1h-intelcard a')||{}).href};});
 console.log(BR,W,JSON.stringify(r),'errs',errs.slice(0,2));
 await b.close();
}}})();
