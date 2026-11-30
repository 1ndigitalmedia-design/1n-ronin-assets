process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright'); const B='https://www.reklam1n.com';
const BLOCK=/doubleclick|googleads|googleadservices|google-analytics|googletagmanager|analytics\.google|stats\.g|google\.com\/(ads|pagead)|facebook\.net|connect\.facebook|hotjar|clarity\.ms|googlesyndication|gstatic\.com\/.*ad/i;
const path=process.argv[2], tags=JSON.parse(process.argv[3]);
(async()=>{const b=await pw.chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.route('**',r=>BLOCK.test(r.url())?r.abort().catch(()=>{}):r.continue().catch(()=>{}));
const pg=await ctx.newPage();let r={};
try{await pg.goto(B+path,{waitUntil:'commit',timeout:25000});await pg.waitForTimeout(6000);
 r=await pg.evaluate((tags)=>{const o={};for(const t of tags){const els=[...document.querySelectorAll(t)];o[t]=els.map(el=>{const a={};for(const at of el.attributes)if(!/^(id|class|style|data-n1-gs|data-ready)$/.test(at.name))a[at.name]=at.value;return a;});}o.__allTags=[...new Set([...document.querySelectorAll('*')].map(e=>e.tagName.toLowerCase()).filter(n=>/^n1-/.test(n)))];return o;},tags);
}catch(e){r={error:e.message.slice(0,80)};}
require('fs').appendFileSync('live-attrs.ndjson',JSON.stringify({path,r})+'\n');console.log(path,'ok');await b.close();process.exit(0);
})();
