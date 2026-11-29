// Referans Worker mantığının node benzetimi (dist/test'ten servis) — yerel gateway + WebKit testi için (aynı kaynak).
const http=require('http'),fs=require('fs'),pathm=require('path');
const ROOT=process.argv[2], PORT=+process.argv[3]||8799;
const VERSIONS=new Set(['v1','rollback-v22']); const SHA=/^[0-9a-f]{7,40}$/;
const MIME={js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',mp4:'video/mp4',bin:'application/octet-stream',woff2:'font/woff2'};
http.createServer((req,res)=>{
 if(req.url==='/testpage.html'){const html=fs.readFileSync(pathm.join(__dirname,'testpage.html'));res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end(html);}
 let segs=decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/,'').split('/');
 const version=segs[0]; if(!VERSIONS.has(version)){res.writeHead(404);return res.end('ver');}
 let rest=segs.slice(1); if(rest.length&&SHA.test(rest[0]))rest=rest.slice(1);
 const rel=rest.join('/'); const fp=pathm.join(ROOT,rel);
 if(!rel||rel.includes('..')||!fp.startsWith(ROOT)){res.writeHead(404);return res.end('bad');}
 fs.readFile(fp,(e,d)=>{if(e){res.writeHead(404);return res.end('nf '+rel);}
  res.writeHead(200,{'content-type':MIME[pathm.extname(fp).slice(1)]||'application/octet-stream','access-control-allow-origin':'*','accept-ranges':'bytes','cache-control':'public, max-age=31536000, immutable'});res.end(d);});
}).listen(PORT,()=>console.log('worker-sim',ROOT,PORT));
