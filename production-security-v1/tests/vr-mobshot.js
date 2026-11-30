process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright'); const fs=require('fs'),P=require('path');
const [,,MODE='prod']=process.argv; const REPO='/home/user/1n-ronin-assets';
const DIST={prod:REPO+'/production-security-v1/dist/v1',fix:REPO+'/production-security-v1/dist/fix',cssonly:REPO+'/production-security-v1/dist/cssonly',jsonly:REPO+'/production-security-v1/dist/jsonly'}[MODE];
const man=DIST?JSON.parse(fs.readFileSync(DIST+'/manifest.json','utf8')):null; const allow=man?new Set(Object.keys(man.files)):null;
const RX=/(?:1n-production-assets\.app-309\.workers\.dev\/(?:v1|v2|rollback-v22)|cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@[0-9a-f]+)\/(?:[0-9a-f]{7,40}\/)?(.+?)(\?.*)?$/;
const MIME={'.js':'application/javascript; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.bin':'application/octet-stream','.svg':'image/svg+xml','.json':'application/json'};
function handle(route){const u=route.request().url();const m=u.match(RX);if(!m)return route.continue().catch(()=>{});const rel=m[1];
  if(MODE!=='orig'&&allow&&!allow.has(rel)&&rel!=='manifest.json')return route.fulfill({status:404}).catch(()=>{});
  const fp=P.join(MODE==='orig'?REPO:DIST,rel);if(!fs.existsSync(fp))return route.fulfill({status:404}).catch(()=>{});
  return route.fulfill({status:200,headers:{'content-type':MIME[P.extname(fp)]||'application/octet-stream','access-control-allow-origin':'*'},body:fs.readFileSync(fp)}).catch(()=>{});}
(async()=>{const b=await pw.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 await ctx.route(/1n-production-assets\.app-309\.workers\.dev\//,handle);await ctx.route(/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@/,handle);
 const pg=await ctx.newPage();await pg.goto('https://www.reklam1n.com/',{waitUntil:'commit',timeout:60000}).catch(()=>{});await pg.waitForTimeout(12000);
 for(let y=0;y<4;y++){await pg.evaluate(k=>scrollTo(0,document.body.scrollHeight*k/4),y);await pg.waitForTimeout(1500);}await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(1500);
 const dir=REPO+'/production-security-v1/qa-vr-shots';await pg.screenshot({path:`${dir}/mob-${MODE}-full.png`,fullPage:true});
 console.log(MODE,'tam sayfa çekildi');await b.close();})();
