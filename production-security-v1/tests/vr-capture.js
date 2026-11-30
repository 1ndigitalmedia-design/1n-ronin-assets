// Orijinal home runtime bağımlılık yakalama: canlı sayfa, Worker istekleri → orijinal jsDelivr @orig'e (her şey yüklü = ground truth).
// Viewport başına TÜM 1n-ronin-assets + wixstatic ronin medya istekleri. node vr-capture.js <chromium|webkit> <width>
process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright'); const fs=require('fs');
const [,,BR='chromium',WS='1920']=process.argv; const W=+WS; const MOB=W<=1024;
const WORKER=/^https:\/\/1n-production-assets\.app-309\.workers\.dev\/(v1|rollback-v22)\/(?:[0-9a-f]{7,40}\/)?(.+?)(\?.*)?$/;
// Worker → orijinal jsDelivr. Hangi commit? Yol öneki → canlı commit eşlemesi.
const ORIG={ 'wix-global-shell-v1':'2a124f910dd62638eaa85c8456b8435b17c28d2a','wix-full-v1':'d24fa373d6d76c0218b3f3b77897a8c2ace04e5e',
 'wix-v647':'dbd9df187804498a8d5e873ed49c7db5fc0ac06c','wix-home-v656':'f97db8edb37f1e1388f276d840e262fc8452b80a',
 'wix-home-v650':'0b2c64d11e51fac11fe4c68d78331f607483ac65','wix-home-v649':'8dfa9c22c3acb9aabbfd8e96c06d14c9570342f6',
 'wix-mobile-performance-v14':'274e02bbda53e00b186c4d1b82349edc9dd32009','wix-studyo-v1':'09612df97e85978976d13edbd79dad0adcc1d1f1',
 'wix-global-stability-v13':'bb6ebc7723625d137035b1074c6dca14c02fb296','wix-markalar-v1':'84d81e4f6753ba61c1e829a74ad23ce5417cc8b2' };
function origUrl(rel){ const top=rel.split('/')[0]; const sha=ORIG[top]; return sha?`https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@${sha}/${rel}`:null; }
(async()=>{const b=await pw[BR].launch(BR==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
 const ctx=await b.newContext(MOB?{viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:BR==='chromium',userAgent:BR==='webkit'?'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1':undefined}:{viewport:{width:W,height:1080}});
 const reqs=new Set(); const r404=new Set();
 // Worker isteklerini orijinal jsDelivr'e yönlendir (ground truth) — ayrıca kaydet
 await ctx.route(/1n-production-assets\.app-309\.workers\.dev\//,route=>{const m=route.request().url().match(WORKER);if(m){reqs.add(m[2]);const o=origUrl(m[2]);if(o)return route.continue({url:o}).catch(()=>{});}return route.continue().catch(()=>{});});
 // jsDelivr 1n-ronin isteklerini de kaydet
 ctx.on('request',rq=>{const u=rq.url();let m=u.match(/1n-ronin-assets@[0-9a-f]+\/(.+?)(\?|$)/);if(m)reqs.add(m[1]);});
 ctx.on('response',rp=>{if(rp.status()>=400){const u=rp.url();let m=u.match(/1n-ronin-assets@[0-9a-f]+\/(.+?)(\?|$)/)||u.match(WORKER);if(m)r404.add(rp.status()+' '+(m[1]||m[2]));}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await pg.goto('https://www.reklam1n.com/',{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
 await pg.waitForTimeout(10000);
 // Ronin ve bölümleri tetikle: kaydır
 for(let y=0;y<4;y++){await pg.evaluate(k=>scrollTo(0,document.body.scrollHeight*k/4),y);await pg.waitForTimeout(1500);}
 await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(2000);
 const ronin=await pg.evaluate(()=>{const h=document.querySelector('ronin-hero-v67,[data-m4-film],.m4-hero');const cv=document.querySelector('ronin-hero-v67 canvas,canvas');const vid=[...document.querySelectorAll('video')].map(v=>(v.currentSrc||v.getAttribute('src')||v.getAttribute('data-sources')||'').split('/').pop()).filter(Boolean);
   return {heroEl:!!h,canvas:!!cv,canvasSize:cv?[cv.width,cv.height]:null,videos:vid.slice(0,4),tier:window.__tier};});
 fs.writeFileSync(`../qa-vr-${BR}-${W}.json`,JSON.stringify({br:BR,w:W,reqs:[...reqs].sort(),r404:[...r404],errs:errs.slice(0,8),ronin},null,1));
 console.log(BR,W,'| istek',reqs.size,'| 404',r404.size,'| hero',ronin.heroEl,'canvas',ronin.canvas,ronin.canvasSize,'tier',ronin.tier,'| errs',errs.length);
 await b.close();
})();
