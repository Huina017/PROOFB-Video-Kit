import {createComponent} from '/src/index.js';
import {galleryPreview} from '/src/gallery-preview.js';
const catalog=await fetch('/src/registry/catalog.json').then(response=>response.json());
const $=id=>document.getElementById(id);
let selected,instance,frame,last;
function list(){
  const query=$('search').value.toLowerCase();
  $('list').replaceChildren(...catalog.filter(item=>[item.id,item.name,item.description].join(' ').toLowerCase().includes(query)).map(item=>{
    const button=document.createElement('button');
    button.textContent=`${String(catalog.indexOf(item)+1).padStart(2,'0')} · ${item.name}`;
    button.setAttribute('aria-current',String(selected===item));
    button.onclick=()=>select(item);
    return button;
  }));
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=null;last=null;}
function seek(ms){$('time').value=ms;instance?.renderAt(ms);$('clock').value=Math.round(ms)+' ms';}
function select(item){
  stop();instance?.destroy();selected=item;
  const {props,duration}=galleryPreview(item);
  instance=createComponent({id:item.executionId,props,theme:{preset:'modern',tokens:{}},viewport:{width:960,height:540}});
  $('stage').replaceChildren(instance.element);
  $('title').textContent=`${String(catalog.indexOf(item)+1).padStart(2,'0')} · ${item.name}`;
  $('props').textContent=JSON.stringify({id:item.executionId,props},null,2);
  $('time').max=Math.max(1,duration);seek(0);list();
}
$('search').oninput=list;
$('time').oninput=()=>seek(Number($('time').value));
$('reset').onclick=()=>{stop();seek(0)};
$('play').onclick=()=>{stop();const tick=now=>{if(last!==null)seek(Math.min(Number($('time').max),Number($('time').value)+now-last));last=now;if(Number($('time').value)<Number($('time').max))frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)};
list();select(catalog[0]);
