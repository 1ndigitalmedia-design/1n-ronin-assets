process.on('unhandledRejection',()=>{});
const pw=require('/opt/node-tools/node_modules/playwright'); const B='https://www.reklam1n.com'; const P='http://127.0.0.1:8799';
const GH=/^https:\/\/cdn\.jsdelivr\.net\/gh\/1ndigitalmedia-design\/1n-ronin-assets@[0-9a-f]+\/(.+?)(\?.*)?$/;
(async()=>{const b=await pw.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:1440,height:900}});
 const local={ok:0,miss:[]};
 await ctx.route('https://cdn.jsdelivr.net/gh/1ndigitalmedia-design/1n-ronin-assets@**',route=>{const m=route.request().url().match(GH);return m?route.continue({url:P+'/'+m[1]}).catch(()=>{}):route.continue().catch(()=>{});});
 ctx.on('response',r=>{if(r.url().startsWith(P)){if(r.status()===200)local.ok++;else local.miss.push(r.status()+' '+r.url().replace(P,''));}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await pg.goto(B+'/',{waitUntil:'commit',timeout:60000});await pg.waitForTimeout(14000);
 const dom=await pg.evaluate(()=>({header:!!document.querySelector('n1-header'),headerKids:document.querySelector('n1-header')?document.querySelector('n1-header').children.length:-1,
   tags:[...new Set([...document.querySelectorAll('*')].map(e=>e.tagName.toLowerCase()).filter(n=>/^n1-/.test(n)))],
   menuBtn:!!document.querySelector('n1-header .n1h-menu'),gs:!!window.__n1GlobalShell}));
 console.log('local 200:',local.ok,'| 404/diğer:',local.miss.length);console.log(local.miss.slice(0,15).join('\n'));
 console.log('DOM:',JSON.stringify(dom));console.log('errs:',errs.slice(0,6));
 await b.close();
})();
