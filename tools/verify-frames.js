import {readFile,mkdir,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {serve} from './serve.js';

const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
if(catalog.length!==64)throw Error(`Expected 64 components, received ${catalog.length}`);
const output=join(process.env.REVIEW_OUTPUT??tmpdir(),'proofb-frame-review');
await mkdir(output,{recursive:true});
const server=await serve();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle'});
const matrix=[];
for(const item of catalog)for(const format of ['long','short'])for(const captionEnabled of [false,true])for(const previewScale of [.35,1.15])for(const ratio of [0,.5,1]){
  const result=await page.evaluate(async({item,format,captionEnabled,previewScale,ratio})=>{
    const {createComponent,videoFrames,fitFrame,inspectFrame}=await import('/src/index.js');
    const {galleryPreview}=await import('/src/gallery-preview.js');
    const frame=videoFrames[format],{props,duration}=galleryPreview(item,{format,captionEnabled});
    const stage=document.querySelector('#stage'),canvas=document.querySelector('#canvas');
    const previewWidth=frame.width*previewScale,previewHeight=frame.height*previewScale,fit=fitFrame(previewWidth,previewHeight,format);
    stage.style.width=previewWidth+'px';stage.style.height=previewHeight+'px';
    canvas.style.width=frame.width+'px';canvas.style.height=frame.height+'px';canvas.style.transform=`translate(${fit.offsetX}px,${fit.offsetY}px) scale(${fit.scale})`;
    const role=item.category==='transition'?'overlay':item.executionId==='subtitle'?'caption':'content';
    const view=createComponent({id:item.executionId,props,viewport:frame,frame:{format,captionEnabled,role}});
    canvas.replaceChildren(view.element);
    let caption;
    if(captionEnabled&&item.executionId!=='subtitle'){
      caption=createComponent({id:'subtitle',props:{text:'공통 자막 프레임 검증 예시입니다.',keywords:[],startMs:0,endMs:duration,durationMs:duration,format},viewport:frame,
        frame:{format,captionEnabled:true,role:'caption'}});canvas.append(caption.element);
    }
    await view.renderAtAsync(duration*ratio);await caption?.renderAtAsync(duration*ratio);await document.fonts.ready;
    await Promise.all([...canvas.querySelectorAll('img')].map(image=>image.decode().catch(()=>{})));
    const report=inspectFrame(view.element,format,{captionEnabled,role});
    const bbox=view.element.getBoundingClientRect();
    const expectedWidth=frame.width*fit.scale,expectedHeight=frame.height*fit.scale;
    const scaledCorrectly=Math.abs(bbox.width-expectedWidth)<2&&Math.abs(bbox.height-expectedHeight)<2;
    const duplicateCaption=item.executionId==='subtitle'&&canvas.querySelectorAll('.vdk-subtitle').length>1;
    const failure={outside:report.outside,captionOverlap:report.captionOverlap,textClipped:report.textClipped,distortedImages:report.distortedImages,
      scaledCorrectly,duplicateCaption,bounds:{width:bbox.width,height:bbox.height},areas:report.areas};
    view.destroy();caption?.destroy();return failure;
  },{item,format,captionEnabled,previewScale,ratio});
  matrix.push({id:item.id,format,captionEnabled,previewScale,ratio,...result});
}

const c064=catalog.find(item=>item.id==='C064');
const variants=[
  ['book',{appearance:'book',leftPage:'A',rightPage:'B',nextLeftPage:'C',nextRightPage:'D'}],
  ['wide-card',{appearance:'plain',width:1400,height:800,radius:36,frontHtml:'<div style="font-size:100px">가로형 카드 앞면</div>',backHtml:'<div style="font-size:100px">뒷면</div>'}],
  ['portrait-photo',{appearance:'plain',width:700,height:1400,rightPhoto:'/assets/terrain.svg',nextLeftPhoto:'/assets/terrain.svg'}],
  ['transparent-svg',{appearance:'plain',width:800,height:800,frontHtml:'<svg viewBox="0 0 200 200" width="200" height="200"><circle cx="100" cy="100" r="85" fill="#39a"/><text x="100" y="112" text-anchor="middle">SVG</text></svg>',backHtml:'<svg viewBox="0 0 200 200" width="200" height="200"><path d="M20 100h160" stroke="#d44" stroke-width="12"/></svg>'}],
  ['snack-front-back',{appearance:'plain',width:650,height:1100,frontHtml:'<div style="font-size:90px">과자 봉지 앞면</div>',backHtml:'<div style="font-size:76px">원재료 정보</div>'}],
  ['fullscreen',{appearance:'plain',width:1920,height:1080,frontHtml:'<div style="font-size:140px">전체 화면 전환</div>',backHtml:'<div style="font-size:140px">다음 장면</div>'}],
  ['composed',{appearance:'plain',width:1200,height:700,children:[{id:'barChart',props:{data:[{label:'A',value:3},{label:'B',value:5}]},x:.08,y:.12,width:.84,height:.72,face:'front'}]}]
];
const c064Shots=[];
for(const [name,overrides] of variants)for(const ratio of [0,.5,1]){
  const path=join(output,`c064-${name}-${ratio}.png`);
  await page.evaluate(async({c064,overrides,ratio})=>{
    const {createComponent,videoFrames}=await import('/src/index.js');
    const frame=videoFrames.long,props={...c064.example.props,...overrides,progress:ratio,durationMs:1200};
    const view=createComponent({id:'C064',props,viewport:frame,frame:{format:'long',role:'overlay'}});
    const canvas=document.querySelector('#canvas');canvas.style.width=frame.width+'px';canvas.style.height=frame.height+'px';canvas.style.transform='scale(.5)';
    document.querySelector('#stage').style.width='960px';document.querySelector('#stage').style.height='540px';canvas.replaceChildren(view.element);
    await view.renderAtAsync(ratio*1200);await document.fonts.ready;window.reviewView=view;
  },{c064,overrides,ratio});
  await page.locator('#stage').screenshot({path});
  c064Shots.push({name,ratio,path,bytes:(await stat(path)).size});
}
await browser.close();server.close();
const failed=matrix.filter(row=>row.outside||row.captionOverlap||row.textClipped||row.distortedImages||!row.scaledCorrectly||row.duplicateCaption);
const failedByComponent=Object.fromEntries([...new Set(failed.map(row=>row.id))].map(id=>[id,failed.filter(row=>row.id===id).length]));
console.log(JSON.stringify({components:catalog.length,cases:matrix.length,passed:matrix.length-failed.length,failedCount:failed.length,failedByComponent,failed:failed.slice(0,20).map(({id,format,captionEnabled,previewScale,ratio,outside,captionOverlap,textClipped,distortedImages,scaledCorrectly,duplicateCaption})=>({id,format,captionEnabled,previewScale,ratio,outside,captionOverlap,textClipped,distortedImages,scaledCorrectly,duplicateCaption})),browserErrors:errors,c064Shots:c064Shots.map(({name,ratio,path,bytes})=>({name,ratio,path,bytes})),output},null,2));
if(failed.length||errors.length||c064Shots.length!==21||c064Shots.some(shot=>shot.bytes<100))process.exitCode=1;
