import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {serve} from './serve.js';

const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
if(catalog.length!==64||new Set(catalog.map(item=>item.id)).size!==64) throw Error('Expected 64 distinct gallery components');
const server=await serve();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1200,height:800}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.status()>=400) errors.push(response.status()+' '+response.url());});
await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});
const results=[];
for(const item of catalog){
  try{
    const result=await page.evaluate(async item=>{
      const {createComponent}=await import('/src/index.js');
      const {galleryPreview}=await import('/src/gallery-preview.js');
      const {props,duration}=galleryPreview(item);
      const view=createComponent({id:item.executionId,props,theme:{preset:'modern',tokens:{}},viewport:{width:960,height:540}});
      document.getElementById('stage').replaceChildren(view.element);
      const frames=[];
      for(const ratio of [0,.25,.5,.75,1]){
        await view.renderAtAsync(duration*ratio);
        await document.fonts.ready;
        await Promise.all([...view.element.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
        frames.push(view.element.outerHTML.length);
      }
      view.renderAt(duration*.5);
      const middle=view.element.outerHTML;
      view.renderAt(duration);
      view.renderAt(duration*.5);
      if(view.element.outerHTML!==middle) throw Error('Reverse seek differs');
      view.destroy();
      return {frames};
    },item);
    results.push({id:item.id,pass:true,...result});
  }catch(error){results.push({id:item.id,pass:false,error:error.message});}
}
const focused=await page.evaluate(async catalog=>{
  const {createComponent}=await import('/src/index.js');
  const {galleryPreview}=await import('/src/gallery-preview.js');
  const get=id=>{
    const item=catalog.find(row=>row.id===id);
    const {props,duration}=galleryPreview(item);
    const view=createComponent({id:item.executionId,props,viewport:{width:960,height:540}});
    document.getElementById('stage').replaceChildren(view.element);
    return {item,props,duration,view};
  };
  const results=[];
  const check=(id,condition)=>results.push({id,pass:Boolean(condition)});
  let x=get('C005');check('C005',!x.view.element.textContent.includes('Illustrative data')&&x.view.element.querySelectorAll('.vdk-bar-value').length===4);x.view.destroy();
  x=get('C010');check('C010',[...x.view.element.querySelectorAll('.vdk-card')].every(card=>getComputedStyle(card).borderTopWidth==='0px'));x.view.destroy();
  x=get('C017');{
    const endpoint=x.view.element.querySelector('.vdk-timeline-endpoint');
    const event=x.view.element.querySelector('.vdk-event .vdk-label');
    const rail=x.view.element.querySelector('.vdk-rail');
    const start=endpoint.getBoundingClientRect(),line=rail.getBoundingClientRect();
    check('C017',getComputedStyle(endpoint).backgroundColor===getComputedStyle(event).backgroundColor&&start.bottom<=line.top);
  }x.view.destroy();
  x=get('C029');{
    const cover=x.view.element.querySelector('.vdk-choice-cover');
    x.view.renderAt(1499);const before=cover.style.translate;
    x.view.renderAt(1510);const after=cover.style.translate;
    x.view.renderAt(2400);const finished=x.view.element.innerHTML;
    x.view.renderAt(2850);
    check('C029',x.props.waitSeconds===1.5&&x.duration===2850&&before!==after&&x.view.element.innerHTML===finished);
  }x.view.destroy();
  x=get('C037');{
    const bar=x.view.element.querySelector('.vdk-segment-bar');
    const line=x.view.element.querySelector('.vdk-segment-threshold');
    const ratio=(x.props.threshold-x.props.min)/(x.props.max-x.props.min);
    const expected=bar.getBoundingClientRect().left+bar.getBoundingClientRect().width*ratio;
    check('C037',Math.abs(line.getBoundingClientRect().left-expected)<2&&parseFloat(getComputedStyle(line,'::before').borderLeftWidth)>=3);
  }x.view.destroy();
  x=get('C051');{
    const strokes=[...x.view.element.querySelectorAll('svg path')].map(path=>path.getAttribute('stroke'));
    check('C051',[...new Set(strokes)].length===3&&strokes.includes('#3678c8')&&strokes.includes('#e17845')&&strokes.includes('#359878'));
  }x.view.destroy();
  {
    const view=createComponent({id:'C055',props:{layers:[{label:'하단'},{label:'중간'},{label:'상단'}],stackDirection:'bottom-up'},viewport:{width:1920,height:1080}});
    const rects=[...view.element.querySelectorAll('svg rect')];
    view.renderAt(0);const hidden=rects.every(rect=>rect.parentElement.style.opacity==='0');const startMotion=view.element.querySelector('svg g').style.transform;
    view.renderAt(1200);const positions=rects.map(rect=>Number(rect.getAttribute('y')));
    check('C055',hidden&&positions[0]>positions[1]&&positions[1]>positions[2]&&startMotion.includes('22px'));
    view.destroy();
  }
  {
    const item=catalog.find(row=>row.id==='C059');
    const view=createComponent({id:'C059',props:{...item.example.props,width:520,height:240,shape:'star'},viewport:{width:1920,height:1080}});
    const face=view.element.querySelector('svg g > path');
    check('C059',face?.getAttribute('d')?.endsWith('Z')&&face.getAttribute('d').includes('727.')&&face.getAttribute('d').includes('232.'));
    view.destroy();
  }
  {
    const item=catalog.find(row=>row.id==='C091');
    const view=createComponent({id:'C091',props:{...item.example.props,routeColor:'#a135df'},viewport:{width:1920,height:1080}});
    const paths=[...view.element.querySelectorAll('svg path')];
    check('C091',paths.some(path=>path.getAttribute('stroke')==='#a135df'));
    view.destroy();
  }
  return results;
},catalog);
await browser.close();server.close();
console.log(JSON.stringify({passed:results.filter(row=>row.pass).length,total:results.length,focused,errors,failed:results.filter(row=>!row.pass)},null,2));
if(errors.length||results.some(row=>!row.pass)||focused.some(row=>!row.pass))process.exitCode=1;
