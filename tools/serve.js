import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,relative,extname,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml'};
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
        res.setHeader('Content-Type',type+'; charset=utf-8');
        res.end(await readFile(file));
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
