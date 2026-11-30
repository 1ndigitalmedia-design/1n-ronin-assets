const http=require('http'),fs=require('fs'),path=require('path');const ROOT=process.argv[2];const PORT=+process.argv[3]||8799;
const MIME={'.js':'application/javascript; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.bin':'application/octet-stream','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'};
http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);const fp=path.join(ROOT,p);
 fs.readFile(fp,(e,d)=>{if(e){res.writeHead(404);res.end('404');return;}res.writeHead(200,{'content-type':MIME[path.extname(fp)]||'application/octet-stream','access-control-allow-origin':'*','accept-ranges':'bytes'});res.end(d);});
}).listen(PORT,()=>console.log('serve',ROOT,PORT));
