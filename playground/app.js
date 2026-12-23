import {createComponent,videoFrames,frameAreas,fitFrame} from '/src/index.js';
import {galleryPreview} from '/src/gallery-preview.js';
const catalog=await fetch('/src/registry/catalog.json').then(response=>response.json());
const $=id=>document.getElementById(id);
let selected,instance,subtitle,animationFrame,last,resizeObserver,format='long',captionEnabled=false,duration=1;
const stage=$('stage'),canvas=$('canvas');

function stop(){if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=null;last=null;}
function destroyViews(){instance?.destroy();subtitle?.destroy();instance=null;subtitle=null;}
function fitCanvas(){
  if(!stage.clientWidth||!stage.clientHeight)return;
  const frame=videoFrames[format],fit=fitFrame(stage.clientWidth,stage.clientHeight,format);
  stage.style.setProperty('--frame-aspect',frame.aspectRatio.replace(':','/'));
  canvas.style.width=frame.width+'px';canvas.style.height=frame.height+'px';
  canvas.style.transform=`translate(${fit.offsetX}px,${fit.offsetY}px) scale(${fit.scale})`;
}
function addGuides(frame){
  canvas.querySelectorAll('.frame-guide').forEach(node=>node.remove());
  if(!$('guides').checked)return;
  const areas=frameAreas(format,{captionEnabled});
  for(const name of ['content',...(captionEnabled?['caption']:[])]){
    const area=areas[name],node=document.createElement('div');
    node.className='frame-guide'+(name==='caption'?' frame-guide-caption':'');
    Object.assign(node.style,{left:area.x+'px',top:area.y+'px',width:area.width+'px',height:area.height+'px'});
    node.dataset.area=name;canvas.append(node);
  }
}
function seek(ms){
  $('time').value=ms;instance?.renderAt(ms);subtitle?.renderAt(ms);$('clock').value=Math.round(ms)+' ms';
}
function select(item){
  stop();destroyViews();selected=item;
  const {props,frame}=galleryPreview(item,{format,captionEnabled});
  const role=item.category==='transition'?'overlay':item.executionId==='subtitle'?'caption':'content';
  instance=createComponent({id:item.executionId,props,theme:{preset:'modern',tokens:{}},viewport:frame,frame:{format,captionEnabled,role}});
  canvas.replaceChildren(instance.element);
  duration=Math.max(1,galleryPreview(item,{format,captionEnabled}).duration);
  if(captionEnabled&&item.executionId!=='subtitle'){
    subtitle=createComponent({id:'subtitle',props:{text:$('captionText').value,keywords:[],startMs:0,endMs:duration,durationMs:duration,format},
      theme:{preset:'modern',tokens:{}},viewport:frame,frame:{format,captionEnabled:true,role:'caption'}});
    canvas.append(subtitle.element);
  }
  $('title').textContent=`${String(catalog.indexOf(item)+1).padStart(2,'0')} · ${item.name}`;
  $('props').textContent=JSON.stringify({id:item.executionId,props,frame:{format,captionEnabled,role}},null,2);
  $('time').max=duration;fitCanvas();addGuides(frame);seek(0);list();
}
function list(){
  const query=$('search').value.toLowerCase();
  $('list').replaceChildren(...catalog.filter(item=>[item.id,item.name,item.description].join(' ').toLowerCase().includes(query)).map(item=>{
    const button=document.createElement('button');
    button.textContent=`${String(catalog.indexOf(item)+1).padStart(2,'0')} · ${item.name}`;
    button.setAttribute('aria-current',String(selected===item));button.onclick=()=>select(item);return button;
  }));
}

$('search').oninput=list;
$('time').oninput=()=>seek(Number($('time').value));
$('reset').onclick=()=>{stop();seek(0)};
$('play').onclick=()=>{stop();const tick=now=>{if(last!==null)seek(Math.min(Number($('time').max),Number($('time').value)+now-last));last=now;if(Number($('time').value)<Number($('time').max))animationFrame=requestAnimationFrame(tick)};animationFrame=requestAnimationFrame(tick)};
$('format').onchange=()=>{format=$('format').value;fitCanvas();if(selected)select(selected)};
$('captions').onchange=()=>{captionEnabled=$('captions').checked;if(selected)select(selected)};
$('guides').onchange=()=>{if(selected)addGuides(videoFrames[format])};
$('captionText').oninput=()=>{if(subtitle)subtitle.update({props:{text:$('captionText').value}})};
resizeObserver=new ResizeObserver(fitCanvas);resizeObserver.observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
fitCanvas();list();select(catalog[0]);
