// Görsel izolasyon: canlı home, Worker/jsDelivr istekleri → yerel varyant (route.fulfill, aynı origin → Chromium).
// mode: orig (orijinal repo) | prod (dist/v1, fail-closed manifest) | fix (dist/fix). Ekran görüntüsü + Ronin/Hizmetler DOM.
// node vr-visual.js <mode> <width>
process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright'); const fs=require('fs'),P=require('path');
const [,,MODE='prod',WS='1920']=process.argv; const W=+WS; const MOB=W<=1024;
const REPO='/home/user/1n-ronin-assets';
const DIST={prod:REPO+'/production-security-v1/dist/v1',fix:REPO+'/production-security-v1/dist/fix',v2:REPO+'/production-security-v1/dist/v2'}[MODE];
const man=DIST?JSON.parse(fs.readFileSync(DIST+'/manifest.json','utf8')):null; const allow=man?new Set(Object.keys(man.files)):null;
const WORKER=/1n-production-assets\.app-309\.workers\.dev\/(?:v1|v2|rollback-v22)\/(?:[0-9a-f]{7,40}\/)?(.+?)(\?.*)?$/;
const GH=/1n-ronin-assets@[0-9a-f]+\/(.+?)(\?.*)?$/;
const MIME={'.js':'application/javascript; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.mp4':'video/mp4','.bin':'application/octet-stream','.svg':'image/svg+xml','.json':'application/json'};
function localFile(rel){ return MODE==='orig' ? P.join(REPO,rel) : P.join(DIST,rel); }
function handle(route){ const u=route.request().url(); const m=u.match(WORKER)||u.match(GH); if(!m) return route.continue().catch(()=>{});
  const rel=m[1];
  if(MODE!=='orig' && allow && !allow.has(rel) && rel!=='manifest.json') return route.fulfill({status:404,body:'not in manifest'}).catch(()=>{}); // fail-closed
  const fp=localFile(rel); if(!fs.existsSync(fp)) return route.fulfill({status:404,body:'missing'}).catch(()=>{});
  return route.fulfill({status:200,headers:{'content-type':MIME[P.extname(fp)]||'application/octet-stream','access-control-allow-origin':'*'},body:fs.readFileSync(fp)}).catch(()=>{}); }
(async()=>{const b=await pw.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await b.newContext(MOB?{viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:W,height:1080}});
 await ctx.route(/1n-production-assets\.app-309\.workers\.dev\//,handle);
 await ctx.route(/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@/,handle);
 const pg=await ctx.newPage();const errs=[];const r404=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,90)));
 pg.on('response',r=>{if(r.status()>=400){const m=r.url().match(WORKER)||r.url().match(GH);if(m)r404.push(r.status()+' '+m[1]);}});
 await pg.goto('https://www.reklam1n.com'+(process.env.PGPATH||'/'),{waitUntil:'commit',timeout:60000}).catch(()=>{});
 await pg.waitForTimeout(11000);
 for(let y=0;y<3;y++){await pg.evaluate(k=>scrollTo(0,document.body.scrollHeight*k/3),y);await pg.waitForTimeout(1200);}
 await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(1500);
 const dir=REPO+'/production-security-v1/qa-vr-shots';fs.mkdirSync(dir,{recursive:true});
 await pg.screenshot({path:`${dir}/home-${MODE}-${W}.png`,fullPage:false});
 const info=await pg.evaluate(()=>{const cv=document.querySelector('ronin-hero-v67 canvas,canvas');const hero=document.querySelector('ronin-hero-v67,.m4-hero,[data-m4-film]');
   const sec=[...document.querySelectorAll('section,[id*=hizmet],[id*=service],[class*=sector],[class*=service]')].slice(0,30).map(s=>({id:s.id,cls:(s.className||'').toString().slice(0,30),h:Math.round(s.getBoundingClientRect().height),bg:getComputedStyle(s).backgroundColor}));
   return {hero:!!hero,canvas:!!cv,canvasPix:cv?cv.width*cv.height:0,sections:sec.filter(s=>s.h>20).length,tier:window.__tier,bodyH:document.body.scrollHeight};});
 fs.writeFileSync(`${REPO}/production-security-v1/qa-vr-vis-${MODE}-${W}.json`,JSON.stringify({mode:MODE,w:W,errs,r404:[...new Set(r404)],info},null,1));
 console.log(MODE,W,'| hero',info.hero,'canvas',info.canvas,'pix',info.canvasPix,'tier',info.tier,'| bölüm',info.sections,'bodyH',info.bodyH,'| 404',[...new Set(r404)].length,'errs',errs.length);
 await b.close();
})();
