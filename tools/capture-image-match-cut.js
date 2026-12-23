import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serve} from './serve.js';

const times=[0,1399,1400,2800];
const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
const server=await serve();
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1020,height:610},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle'});
await mkdir('output/review/image-match-cut',{recursive:true});
const item=catalog.find(v=>v.id==='C094');
for(const time of times){
  await page.evaluate(async ({item,time})=>{
    const {createComponent}=await import('/src/index.js');
    window.view?.destroy();
    const host=document.getElementById('stage');
    host.style.cssText='width:960px;height:540px;min-width:960px;min-height:540px;max-width:none;max-height:none;padding:0;margin:0;';
    window.view=createComponent({id:item.id,props:{...item.example.props,durationMs:item.previewDurationMs},viewport:{width:960,height:540}});
    host.replaceChildren(window.view.element);
    
    const photos=[...window.view.element.querySelectorAll('[data-asset-state]')];
    await Promise.all(photos.map(photo=>photo.ready));
    if(photos.length!==2||photos.some(photo=>photo.dataset.assetState!=='ready'))throw Error('Images failed to load');
    const sample=t=>{
      window.view.renderAt(t);
      return window.view.element.innerHTML;
    };
    const mid=1400;
    const frames=[0,mid,2800].map(sample);
    if(new Set(frames).size!==3||sample(0)!==frames[0])throw Error(item.id+' reset');
    if(item.id==='C094'){
      const overlay=createComponent({id:'C021',viewport:{width:240,height:135}});
      overlay.element.style.position='absolute';
      host.append(overlay.element);
      overlay.renderAt(500);
      if(sample(mid)!==frames[1])throw Error('composition');
      overlay.destroy();
    }
    for(const [testTime,visibleIndex] of [[1399,0],[1400,1]]){
      sample(testTime);
      if(photos.some((photo,i)=>(photo.parentElement.style.visibility==='visible')!==(i===visibleIndex)))
        throw Error('Incorrect image at match cut');
    }
    sample(time);
    await document.fonts.ready;
  },{item,time});
  const host=page.locator('#stage');
  const box=await host.boundingBox();
  if(Math.round(box.width)!==960||Math.round(box.height)!==540)throw Error(`${time}: incorrect capture size ${box.width}x${box.height}`);
  await host.screenshot({path:`output/review/image-match-cut/${time}.png`});
}
const images=await Promise.all(times.map(time=>readFile('output/review/image-match-cut/'+time+'.png')));
const contact=await browser.newPage({viewport:{width:1920,height:1740},deviceScaleFactor:1});
const cards=images.map((bytes,i)=>`<div><header>${["첫 이미지","전환 직전","전환 직후","두 번째 이미지"][i]}</header><img src="data:image/png;base64,${bytes.toString('base64')}"></div>`).join('');
await contact.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:20px;background:#171717;color:white;font:22px system-ui;display:grid;align-content:start;grid-template-columns:960px 960px;gap:20px}header{height:40px}img{width:960px;height:540px;display:block}</style>${cards}`);
await contact.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
await contact.screenshot({path:'output/review/image-match-cut/comparison.png',fullPage:true});
await contact.evaluate(()=>document.body.style.zoom='.32');
await contact.screenshot({path:'output/review/image-match-cut/thumb.png',clip:{x:0,y:0,width:635,height:395}});
await browser.close();server.close();
if(errors.length)throw Error(errors.join('\n'));
console.log('Captured four 960x540 frames and comparison.png');

