import {readFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';
import ffmpeg from 'ffmpeg-static';
import {serve} from './serve.js';

const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
const format=process.argv.includes('--short')?'short':'long';
const requestedIds=process.argv.find(arg=>arg.startsWith('--ids='))?.slice(6).split(',');
const items=requestedIds?catalog.filter(item=>requestedIds.includes(item.id)):catalog;
if(requestedIds&&items.length!==requestedIds.length)throw Error('Unknown render ID');
const frame={long:{width:1920,height:1080},short:{width:1080,height:1920}}[format];
const output=process.env.REVIEW_OUTPUT??tmpdir();await mkdir(output,{recursive:true});
const outputFile=join(output,`proofb-gallery-${format}.mp4`);
const server=await serve();const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:frame.width,height:frame.height},deviceScaleFactor:1});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url())});
await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle'});
const encoder=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-vf',`scale=${frame.width}:${frame.height},setsar=1`,'-c:v','libx264','-pix_fmt','yuv420p',outputFile],{stdio:['pipe','ignore','pipe']});
let encoderError='';encoder.stderr.on('data',chunk=>encoderError+=chunk);
for(const item of items)for(const ratio of [0,.5,1]){
  await page.evaluate(async({item,ratio,format})=>{
    const {createComponent,videoFrames}=await import('/src/index.js');
    const {galleryPreview}=await import('/src/gallery-preview.js');
    const {props,duration}=galleryPreview(item,{format,captionEnabled:false});
    const canvas=document.querySelector('#canvas'),stage=document.querySelector('#stage');
    stage.style.width=videoFrames[format].width+'px';stage.style.height=videoFrames[format].height+'px';
    canvas.style.width=videoFrames[format].width+'px';canvas.style.height=videoFrames[format].height+'px';canvas.style.transform='none';
    const role=item.category==='transition'?'overlay':item.executionId==='subtitle'?'caption':'content';
    const view=createComponent({id:item.executionId,props,theme:{preset:'modern',tokens:{}},viewport:videoFrames[format],frame:{format,role}});
    document.querySelector('#canvas').replaceChildren(view.element);await view.renderAtAsync(duration*ratio);await document.fonts.ready;
    await Promise.all([...view.element.querySelectorAll('img')].map(image=>image.decode().catch(()=>{})));
    window.renderView?.destroy();window.renderView=view;
  },{item,ratio,format});
  const jpeg=await page.locator('#stage').screenshot({type:'jpeg',quality:94});
  if(!encoder.stdin.write(jpeg))await new Promise(resolve=>encoder.stdin.once('drain',resolve));
}
encoder.stdin.end();const code=await new Promise(resolve=>encoder.once('exit',resolve));
await browser.close();server.close();
console.log(JSON.stringify({format,width:frame.width,height:frame.height,components:items.length,frames:items.length*3,output:outputFile,errors,encoderError}));
if(code||errors.length)process.exitCode=1;
