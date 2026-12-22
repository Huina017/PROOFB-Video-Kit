import {readFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
import ffmpeg from 'ffmpeg-static';
import {serve} from './serve.js';

const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
await mkdir('output',{recursive:true});
const server=await serve();
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url());});
await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});
const encoder=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-vf','scale=960:540,setsar=1','-c:v','libx264','-pix_fmt','yuv420p','output/gallery-smoke.mp4'],{stdio:['pipe','ignore','pipe']});
let encoderError='';encoder.stderr.on('data',chunk=>encoderError+=chunk);
for(const item of catalog){
  for(const ratio of [0,.5,1]){
    await page.evaluate(async({item,ratio})=>{
      const {createComponent}=await import('/src/index.js');
      const {galleryPreview}=await import('/src/gallery-preview.js');
      const {props,duration}=galleryPreview(item);
      window.current?.destroy();
      window.current=createComponent({id:item.executionId,props,theme:{preset:'modern',tokens:{}},viewport:{width:960,height:540}});
      document.getElementById('stage').replaceChildren(window.current.element);
      await window.current.renderAtAsync(duration*ratio);
      await document.fonts.ready;
      await Promise.all([...window.current.element.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
    },{item,ratio});
    const jpeg=await page.locator('#stage').screenshot({type:'jpeg',quality:90});
    if(!encoder.stdin.write(jpeg))await new Promise(resolve=>encoder.stdin.once('drain',resolve));
  }
}
encoder.stdin.end();
const code=await new Promise(resolve=>encoder.once('exit',resolve));
await browser.close();server.close();
console.log(JSON.stringify({components:catalog.length,frames:catalog.length*3,output:'output/gallery-smoke.mp4',errors,encoderError}));
if(code||errors.length)process.exitCode=1;
