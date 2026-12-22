import {html} from '../core/dom.js';

export function mountScreenMedia(parent,{mediaSrc,mediaKind,mediaFit,videoStartMs,videoSpeed,videoLoop}) {
  if (!mediaSrc) return null;
  const kind=mediaKind==='auto'
    ? /^(data:video\/)|\.(mp4|webm)(?:[?#]|$)/i.test(mediaSrc)?'video':'image'
    : mediaKind;
  const node=html(kind==='video'?'video':'img','vdk-device-media');
  node.style.objectFit=mediaFit;
  let disposed=false,target=0,failure;
  const waiters=new Set();
  const notify=()=>{ for(const wake of waiters)wake(); };
  function changed(){
    return new Promise((resolve,reject)=>{
      const done=()=>{clearTimeout(timeout);waiters.delete(done);resolve();};
      const timeout=setTimeout(()=>{waiters.delete(done);reject(new Error('Timed out waiting for screen media'));},10000);
      waiters.add(done);
    });
  }
  const fail=()=>{failure=new Error('Unable to load screen media');node.dataset.assetState='error';notify();};
  node.addEventListener('error',fail);
  node.dataset.assetState='loading';
  let paint=()=>{};
  let readyToCapture;
  if(kind==='video'){
    node.muted=true;
    node.preload='auto';
    node.playsInline=true;
    const EPS=0.001;
    const desired=()=>{
      if(!(node.duration>0)||!Number.isFinite(node.duration))return 0;
      return videoLoop?target%node.duration:Math.min(target,Math.max(0,node.duration-EPS));
    };
    const flush=()=>{
      if(!disposed&&!failure&&node.readyState>=1&&!node.seeking&&Math.abs(node.currentTime-desired())>EPS)
        node.currentTime=desired();
      notify();
    };
    node.addEventListener('loadedmetadata',flush);
    node.addEventListener('seeked',flush);
    node.addEventListener('loadeddata',()=>{if(!failure){node.dataset.assetState='ready';flush();}});
    paint=ms=>{target=(videoStartMs+Math.max(0,ms)*videoSpeed)/1000;flush();};
    readyToCapture=async()=>{
      while(!disposed&&!failure&&(node.readyState<2||node.seeking||Math.abs(node.currentTime-desired())>EPS)){
        await changed();
      }
      if(failure&&!disposed)throw failure;
    };
  }else{
    node.alt='';
    node.addEventListener('load',()=>{node.dataset.assetState='ready';notify();});
    readyToCapture=async()=>{
      while(!disposed&&!failure&&node.dataset.assetState!=='ready')await changed();
      if(failure&&!disposed)throw failure;
      if(!disposed)await node.decode();
    };
  }
  node.src=mediaSrc;
  parent.append(node);
  return {
    node,paint,readyToCapture,
    dispose(){
      disposed=true;
      if(kind==='video')node.pause();
      node.removeAttribute('src');
      if(kind==='video')node.load();
      notify();
    }
  };
}
