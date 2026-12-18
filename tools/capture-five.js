import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serve} from './serve.js';

const label=process.argv[2]??'before';
const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
const ids=['C005','C010','C017','C029','C037'];
const server=await serve();
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});
await mkdir(`output/review/${label}`,{recursive:true});
for(const id of ids){
  const item=catalog.find(entry=>entry.id===id);
  await page.evaluate(async({item})=>{
    const {createComponent}=await import('/src/index.js');
    const {galleryPreview}=await import('/src/gallery-preview.js');
    const {props,duration}=galleryPreview(item);
    window.review?.destroy();
    window.review=createComponent({id:item.executionId,props,theme:{preset:'modern',tokens:{}},viewport:{width:960,height:540}});
    document.getElementById('stage').replaceChildren(window.review.element);
    window.review.renderAt(duration*(item.id==='C029'?.9:.8));
    await document.fonts.ready;
    await Promise.all([...window.review.element.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
  },{item});
  await page.locator('#stage').screenshot({path:`output/review/${label}/${id}.png`});
}
await browser.close();server.close();
