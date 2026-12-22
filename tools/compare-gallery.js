import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve,relative,extname,isAbsolute,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {galleryPreview} from '../src/gallery-preview.js';

const publicRoot=fileURLToPath(new URL('../',import.meta.url));
const companyRoot=process.env.COMPANY_FRONTEND_ROOT;
if(!companyRoot) throw Error('Set COMPANY_FRONTEND_ROOT to the company frontend directory');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    const side=url.pathname.startsWith('/company/')?'company':'public';
    const root=side==='company'?companyRoot:publicRoot;
    const sub=url.pathname.slice(side.length+2);
    const file=resolve(root,sub);
    if(relative(root,file).startsWith('..')||isAbsolute(relative(root,file))||!types[extname(file)]) throw Error('Unavailable');
    res.setHeader('Content-Type',types[extname(file)]+'; charset=utf-8');
    res.end(await readFile(file));
  }catch{res.writeHead(404);res.end('Unavailable');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const requested=process.env.COMPARE_IDS?.split(',');
const reviewDirectory=process.env.COMPARE_REVIEW_DIR;
if(reviewDirectory)await mkdir(reviewDirectory,{recursive:true});
const sourceCatalog=JSON.parse(await readFile(join(publicRoot,'src/registry/catalog.json')));
const companyCatalog=JSON.parse(await readFile(join(companyRoot,'lib/design-kit-catalog.json')));
if(sourceCatalog.map(item=>item.id).join()!==companyCatalog.map(item=>item.id).join()){
  throw Error('Public company and source catalogs differ in IDs or order');
}
const companyById=new Map(companyCatalog.map(item=>[item.id,item]));
const catalog=sourceCatalog.filter(item=>!requested||requested.includes(item.id));
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url());});
const checkpoints=[0,.1,.25,.5,.75,.9,1];
const results=[];
for(const item of catalog){
  const {props,duration}=galleryPreview(item);
  const milestones=item.id==='C029'?[Number(props.waitSeconds)*1000/duration]:item.id==='C023'?[Number(props.initialHoldMs??650)/duration]:[];
  const times=[...new Set([...checkpoints,...milestones.filter(value=>value>0&&value<1)])].sort((a,b)=>a-b);
  const frames=[];
  for(const ratio of times){
    const pair=[];
    for(const side of ['company','public']){
      const modulePath=side==='company'?'/company/lib/design-kit-runtime/index.js':'/public/src/index.js';
      const stylePath=side==='company'?'/company/public/design-kit/runtime.css':'/public/src/style.css';
      const assetsPath=side==='company'?'/company/public/design-kit':'/public';
      await page.goto(base+(side==='company'?'/company/lib/design-kit-catalog.json':'/public/src/registry/catalog.json'),{waitUntil:'domcontentloaded'});
      await page.setContent(`<link rel="stylesheet" href="${base+stylePath}"><div id="host" style="width:960px;height:540px;container-type:size"></div>`);
      const sideItem=side==='company'?companyById.get(item.id):item;
      const preview=galleryPreview(sideItem);
      const state=await page.evaluate(async({id,props,duration,ratio,modulePath,assetsPath})=>{
        const runtime=await import(modulePath);
        const replaceAssets=value=>{
          if(typeof value==='string') {
            if(value.startsWith('/design-kit/assets/')) return assetsPath+value.slice('/design-kit'.length);
            return value.startsWith('/assets/')?assetsPath+value:value;
          }
          if(Array.isArray(value)) return value.map(replaceAssets);
          if(value&&typeof value==='object') return Object.fromEntries(Object.entries(value).map(([key,val])=>[key,replaceAssets(val)]));
          return value;
        };
        const instance=runtime.createComponent({id,props:replaceAssets(props),theme:{preset:'modern',tokens:{}},viewport:{width:960,height:540}});
        document.getElementById('host').append(instance.element);
        await instance.renderAtAsync(duration*ratio);
        await document.fonts.ready;
        await Promise.all([...instance.element.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
        const surface=instance.element.querySelector('.vdk-particle-surface');
        if(surface?.ready) await surface.ready;
        await instance.renderAtAsync(duration*ratio);
        return {duration,html:instance.element.outerHTML.length};
      },{id:sideItem.executionId,...preview,ratio,modulePath,assetsPath});
      const png=await page.locator('#host').screenshot();
      if(reviewDirectory&&ratio===.75&&Number(item.id.slice(1))>=95)await writeFile(join(reviewDirectory,item.id+'-'+side+'.png'),png);
      pair.push({state,png});
    }
    frames.push({ratio,equal:pair[0].png.equals(pair[1].png),durationEqual:pair[0].state.duration===pair[1].state.duration});
  }
  results.push({id:item.id,frames});
  console.log(item.id+' '+frames.filter(frame=>frame.equal&&frame.durationEqual).length+'/'+frames.length);
}
await browser.close();server.close();
const report=process.env.COMPARE_OUTPUT || join(publicRoot,'output/gallery-comparison.json');
await mkdir(dirname(report),{recursive:true});
await writeFile(report,JSON.stringify({viewport:{width:960,height:540},theme:'modern',checkpoints,results,errors},null,2));
console.log(JSON.stringify({matched:results.reduce((n,row)=>n+row.frames.filter(f=>f.equal&&f.durationEqual).length,0),total:results.reduce((n,row)=>n+row.frames.length,0),errors}));
if(errors.length||results.some(row=>row.frames.some(frame=>!frame.equal||!frame.durationEqual)))process.exitCode=1;
