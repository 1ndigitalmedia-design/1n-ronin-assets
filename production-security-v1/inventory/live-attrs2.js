const pw=require('/opt/node-tools/node_modules/playwright'); const B='https://www.reklam1n.com';
const BLOCK=/doubleclick|googleads|googleadservices|google-analytics|googletagmanager|analytics\.google|stats\.g|google\.com\/(ads|pagead)|facebook\.net|connect\.facebook|hotjar|clarity\.ms|googlesyndication/i;
const TARGETS=JSON.parse(process.argv[2]);
process.on('unhandledRejection',()=>{});
(async()=>{const b=await pw.chromium.launch();const out={};
for(const [path,tags] of Object.entries(TARGETS)){
 const ctx=await b.newContext({viewport:{width:1440,height:900}});
 await ctx.route('**',r=>BLOCK.test(r.url())?r.abort().catch(()=>{}):r.continue().catch(()=>{}));
 const pg=await ctx.newPage();
 try{await pg.goto(B+path,{waitUntil:'domcontentloaded',timeout:30000});}catch(e){}
 await pg.waitForTimeout(5000);
 try{out[path]=await pg.evaluate((tags)=>{const r={};for(const t of tags){const els=[...document.querySelectorAll(t)];r[t]=els.map(el=>{const a={};for(const at of el.attributes)if(!/^(id|class|style)$/.test(at.name))a[at.name]=at.value;return a;});}r.__allTags=[...new Set([...document.querySelectorAll('*')].map(e=>e.tagName.toLowerCase()).filter(n=>/^n1-/.test(n)))];return r;},tags);}catch(e){out[path]={error:e.message.slice(0,60)};}
 await ctx.close();}
console.log(JSON.stringify(out));
})();
