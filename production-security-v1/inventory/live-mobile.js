const pw=require('/opt/node-tools/node_modules/playwright'); const B='https://www.reklam1n.com';
const H=/jsdelivr\.net|wixstatic\.com\/(media|video)|video\.wixstatic/i;
(async()=>{const b=await pw.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const all={};
for(const path of ['/','/e-ticaret-yonetimi','/reklam-yonetimi']){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1'});
 const pg=await ctx.newPage();const s=new Set();pg.on('request',r=>{const u=r.url();if(H.test(u)&&/\.(mp4|webp|bin|js)(\?|$)/.test(u))s.add(u.split('?')[0]);});
 try{await pg.goto(B+path,{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(11000);}catch(e){}
 all[path]=[...s].filter(u=>/ronin|film|still|m5|video|\.bin|\.mp4|\.webp/i.test(u)).sort();await ctx.close();}
require('fs').writeFileSync('live-mobile.json',JSON.stringify(all,null,1));
for(const p in all){console.log('==',p);for(const u of all[p])console.log('  ',u.replace(/https:\/\/cdn.jsdelivr.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@(\w{7})\w*\//,'gh@$1/').replace('https://',''));}
})();
