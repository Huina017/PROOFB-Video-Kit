import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serve} from './serve.js';

const ids=['C073','C074'];
const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
const server=await serve();
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1020,height:610},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle'});
await mkdir('output/review/expansion-five',{recursive:true});
for(const id of ids){
  const item=catalog.find(v=>v.id===id);
  await page.evaluate(async item=>{
    const {createComponent}=await import('/src/index.js');
    window.view?.destroy();
    const host=document.getElementById('stage');
    host.style.cssText='width:960px;height:540px;min-width:960px;min-height:540px;max-width:none;max-height:none;padding:0;margin:0;';
    window.view=createComponent({id:item.id,props:{...item.example.props,durationMs:item.previewDurationMs},viewport:{width:960,height:540}});
    host.replaceChildren(window.view.element);
    
    const sample=t=>{
      window.view.renderAt(t);
      return window.view.element.innerHTML;
    };
    const mid=1100;
    const frames=[0,mid,2200].map(sample);
    if(frames[0]===frames[1]||sample(0)!==frames[0])throw Error(item.id+' reset');
    if(item.id==='C073'){
      const overlay=createComponent({id:'C021',viewport:{width:240,height:135}});
      overlay.element.style.position='absolute';
      host.append(overlay.element);
      overlay.renderAt(500);
      if(sample(1100)!==frames[1])throw Error('composition');
      overlay.destroy();
    }
    sample(({C073:1640,C074:900})[item.id]);
    await document.fonts.ready;
  },item);
  const host=page.locator('#stage');
  const box=await host.boundingBox();
  if(Math.round(box.width)!==960||Math.round(box.height)!==540)throw Error(`${id}: incorrect capture size ${box.width}x${box.height}`);
  await host.screenshot({path:`output/review/expansion-five/${id}.png`});
}
const images=await Promise.all(ids.map(id=>readFile(`output/review/expansion-five/${id}.png`)));
const contact=await browser.newPage({viewport:{width:1920,height:1740},deviceScaleFactor:1});
const cards=images.map((bytes,i)=>`<div><header>${catalog.findIndex(v=>v.id===ids[i])+1} · ${ids[i]} · ${catalog.find(v=>v.id===ids[i]).name}</header><img src="data:image/png;base64,${bytes.toString('base64')}"></div>`).join('');
await contact.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:20px;background:#171717;color:white;font:22px system-ui;display:grid;align-content:start;grid-template-columns:960px 960px;gap:20px}header{height:40px}img{width:960px;height:540px;display:block}</style>${cards}`);
await contact.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
await contact.screenshot({path:'output/review/expansion-five/comparison.png',fullPage:true});
await contact.evaluate(()=>document.body.style.zoom='.32');
await contact.screenshot({path:'output/review/expansion-five/thumb.png',clip:{x:0,y:0,width:635,height:585}});
await browser.close();server.close();
if(errors.length)throw Error(errors.join('\n'));
console.log('Captured two 960x540 frames and comparison.png');

