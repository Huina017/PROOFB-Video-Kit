import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,relative,extname,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm'};
export function serve(port=0) {
  return new Promise((resolveServer,reject)=>{
    const server=createServer(async(req,res)=>{
      try {
        const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
        if(path==='/favicon.ico') { res.writeHead(204); res.end(); return; }
        const file=resolve(root,'.'+(path==='/'?'/playground/index.html':path));
        const rel=relative(root,file);
        const type=types[extname(file)];
        if(rel.startsWith('..')||isAbsolute(rel)||!type) throw Error('Unavailable');
        const body=await readFile(file);
        res.setHeader('Content-Type',type.startsWith('text/')?type+'; charset=utf-8':type);
        if(type.startsWith('video/')){
          res.setHeader('Accept-Ranges','bytes');
          const range=req.headers.range;
          if(range){
            const match=/^bytes=(\d*)-(\d*)$/.exec(range);
            const start=match?.[1]?Number(match[1]):Math.max(0,body.length-Number(match?.[2]));
            const end=match?.[1]&&match[2]?Math.min(body.length-1,Number(match[2])):body.length-1;
            if(!match||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=body.length){
              res.writeHead(416,{'Content-Range':'bytes */'+body.length});res.end();return;
            }
            res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+body.length,'Content-Length':end-start+1});
            res.end(req.method==='HEAD'?undefined:body.subarray(start,end+1));return;
          }
        }
        res.setHeader('Content-Length',body.length);
        res.end(req.method==='HEAD'?undefined:body);
      } catch {
        res.writeHead(404);
        res.end('Unavailable');
      }
    });
    server.once('error',reject);
    server.listen(port,'127.0.0.1',()=>resolveServer(server));
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const server=await serve(Number(process.env.PORT??4173));
  console.log('http://127.0.0.1:'+server.address().port);
}
