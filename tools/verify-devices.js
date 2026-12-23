import assert from 'node:assert/strict';
import {mkdir, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import ffmpeg from 'ffmpeg-static';
import {serve} from './serve.js';

const fixtureRoot=join(process.env.REVIEW_OUTPUT??tmpdir(),'proofb-device-test-inputs');
await mkdir(fixtureRoot,{recursive:true});
const fixture=name=>fixtureRoot+'/'+name;
function video(name,codec){
  execFileSync(ffmpeg,['-v','error','-y','-f','lavfi','-i','color=red:s=160x96:r=12:d=1',
    '-f','lavfi','-i','color=blue:s=160x96:r=12:d=1',
    '-filter_complex','[0:v][1:v]concat=n=2:v=1:a=0','-c:v',codec,'-threads','2',fixture(name)]);
}
video('sample.mp4','libx264');
video('sample.webm','libvpx-vp9');
const data=async(name,mime)=>'data:'+mime+';base64,'+(await readFile(fixture(name))).toString('base64');
const videos=await Promise.all([data('sample.mp4','video/mp4'),data('sample.webm','video/webm')]);
const server=await serve();
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const base='http://127.0.0.1:'+server.address().port;
  await page.goto(base+'/');
  const fixtureBytes=await readFile(fixture('sample.mp4'));
  await page.route('**/__device-fixture/sample.mp4',route=>route.fulfill({status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes 0-63/${fixtureBytes.length}`,'Accept-Ranges':'bytes'},body:fixtureBytes.subarray(0,64)}));
  const mediaRange=await page.evaluate(async()=>{const response=await fetch('/__device-fixture/sample.mp4',{headers:{Range:'bytes=0-63'}});return {status:response.status,length:(await response.arrayBuffer()).byteLength}});
  assert.equal(mediaRange.status,206);
  assert.equal(mediaRange.length,64);
  const result=await page.evaluate(async videos=>{
    const {createComponent}=await import('/src/index.js');
    const host=document.querySelector('#stage');
    const require=(condition,label)=>{if(!condition)throw Error(label);};
    const mount=(id,props={},viewport={width:960,height:540})=>{
      window.active?.destroy();
      const view=createComponent({id,props,viewport});
      host.replaceChildren(view.element);
      window.active=view;
      return view;
    };
    const media=(kind,name)=>({mediaSrc:name,mediaKind:kind});
    const formatTests=['png','jpeg','webp'];
    const canvas=document.createElement('canvas');
    canvas.width=180;
    canvas.height=400;
    const context=canvas.getContext('2d');
    context.fillStyle='#23b36a';
    context.fillRect(0,0,180,400);
    for(const format of formatTests){
      const profile=mount('C095',media('image',canvas.toDataURL('image/'+format)));
      await profile.renderAtAsync(950);
      require(profile.element.querySelector('img').naturalHeight===400,format+' image');
    }
    const cursor={id:'C099',props:{coordinateSpace:'screen',durationMs:2100,
      start:{x:.15,y:.2},waypoints:[{x:.44,y:.58,holdMs:300,action:'click'}],
      end:{x:.85,y:.75,holdMs:420,action:'doubleClick'}}};
    const phone=mount('C095',{mediaSrc:'/assets/terrain.svg',scrollDirection:'down',contentLength:2,
      frameRotation:12,children:[cursor]},{width:540,height:960});
    await phone.renderAtAsync(0);
    const screen=phone.element.querySelector('.vdk-device-screen');
    require(getComputedStyle(screen).overflow==='hidden','Screen masks content');
    require(screen.querySelector('.vdk-cursor-stage')&&screen.querySelector('img').naturalWidth>0,'Phone, SVG and cursor');
    const plane=screen.querySelector('.vdk-device-plane');
    const original=plane.style.transform;
    await phone.renderAtAsync(2100);
    require(plane.style.transform!==original,'Scroll changes position');
    await phone.renderAtAsync(0);
    require(plane.style.transform===original,'Reverse seek reproduces scroll position');
    const body=phone.element.querySelector('.vdk-device').getBoundingClientRect();
    const frame=phone.element.getBoundingClientRect();
    require(Math.abs(body.x+body.width/2-frame.x-frame.width/2)<.1,'Portrait frame centered horizontally');
    require(Math.abs(body.y+body.height/2-frame.y-frame.height/2)<.1,'Portrait frame centered vertically');

    const nestedBrowser={id:'C098',props:{children:[{id:'barChart',props:{data:[{label:'A',value:2},{label:'B',value:4}]}}]}};
    const chartFrame=mount('C096',{children:[nestedBrowser]});
    await chartFrame.renderAtAsync(950);
    require(chartFrame.element.querySelectorAll('.vdk-device-browser .vdk-bar').length===2,'Monitor carries browser and chart');

    const monitor=mount('C096',{aspectRatio:'21:9',showStand:false,children:[
      {id:'C098',width:1,height:1},
      {...cursor,space:'stage'}
    ]});
    require(!monitor.element.querySelector('.vdk-monitor-mount'),'Stand is optional');
    require(monitor.element.querySelector('.vdk-device-screen .vdk-device-browser')!==null,'Browser nests inside monitor');
    require(monitor.element.querySelector('.vdk-device-stage > .vdk-device-slot .vdk-cursor-stage')!==null,'Stage cursor stays outside screen');
    require(Math.abs(parseFloat(monitor.element.querySelector('.vdk-device-panel').style.height)-680*9/21)<.001,'Aspect ratio applied');

    const map=mount('C095',{orientation:'horizontal',children:[
      {id:'mapMarker',props:{src:'/assets/terrain.svg',text:'출발'}},
      {id:'C091',space:'screen'}
    ]});
    require(map.element.querySelector('.vdk-map-marker')!==null&&map.element.querySelector('.vdk-device-screen svg')!==null,'Map and route nested');
    const match=mount('C098',{children:[{id:'C094'}]});
    await match.renderAtAsync(1450);
    require(match.element.querySelectorAll('.vdk-image').length===2,'Browser carries image match cut');

    const tracking=mount('C099',{durationMs:2000,easing:'linear',cursorPath:'straight',start:{x:.1,y:.2},
      end:{x:.9,y:.8},clickEffect:'highlight',clicks:[{x:.35,y:.55,timeMs:1000,action:'click'}]});
    const svg=tracking.element.querySelector('svg');
    await tracking.renderAtAsync(1000);
    require(svg.querySelector('circle').getAttribute('cx')==='672','Click x coordinate uses the 1920px logical frame');
    require(svg.querySelector('circle').getAttribute('cy')==='594','Click y coordinate uses the 1080px logical frame');
    require(svg.querySelector('[data-cursor-icon]').getAttribute('transform').startsWith('translate(672 594)'), 'Visible cursor reaches the click');
    await tracking.renderAtAsync(0);
    require(svg.querySelector('circle').getAttribute('visibility')==='hidden','No pre-click effect');

    const loop={id:'C095',props:{children:[]}};
    loop.props.children.push(loop);
    try { createComponent(loop); throw Error('Cyclic composition accepted'); }
    catch(error) { require(error.code==='INVALID_INPUT','Cycle rejected'); }
    try { createComponent({id:'C099',props:{waypoints:[{x:2,y:0}]}}); throw Error('Bad coordinate accepted'); }
    catch(error) { require(error.code==='INVALID_INPUT','Coordinates validated'); }

    const checks=[];
    for(const uri of [...videos,videos[0]]){
      const screen=mount('C098',media('video',uri));
      const video=screen.element.querySelector('video');
      const pixels=document.createElement('canvas');
      pixels.width=pixels.height=2;
      const samplePixels=pixels.getContext('2d');
      for(const at of [250,1500,250]){
        await screen.renderAtAsync(at);
        require(video.readyState>=2&&!video.seeking&&Math.abs(video.currentTime-at/1000)<.06,'Video seek '+at);
        samplePixels.drawImage(video,0,0,2,2);
        const [r,,b]=samplePixels.getImageData(0,0,1,1).data;
        require(at<1000?r>b:b>r,'Correct decoded frame at '+at);
      }
      checks.push(uri.startsWith('data:')?uri.split(';')[0]:'MP4 asset path');
    }
    window.active?.destroy();
    return {images:['PNG','JPEG','WebP','SVG'],videos:checks,combinations:5,coordinates:true,portrait:true};
  },videos);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result));
}finally{
  await browser.close();
  server.close();
}
