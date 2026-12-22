import {html} from '../core/dom.js';
import {invalid} from '../core/instance.js';
import {number,string,choice,object,arrayOf,timing} from '../core/schema.js';
import {easings,progress} from '../animations/index.js';
import {mountScreenMedia} from './screen-media.js';

const unit=()=>number(0,1);
const bool={type:'boolean'};
const time=()=>number(0,3600000);
const effect=choice('none','fade','scale','slide');
const childSchema=object({id:string(true),props:{type:'object'},theme:{type:'object'},space:choice('content','screen','stage'),
  x:unit(),y:unit(),width:number(.01,1),height:number(.01,1),startMs:time(),endMs:time()});
const schema={
  frameX:unit(),frameY:unit(),frameScale:number(.1,1.5),frameRotation:number(-180,180),deviceColor:string(),
  screenColor:string(),shadowEnabled:bool,enterEffect:effect,exitEffect:effect,enterMs:time(),exitMs:time(),
  mediaKind:choice('auto','image','video'),mediaSrc:string(),mediaFit:choice('contain','cover','fill'),
  mediaX:number(-1,1),mediaY:number(-1,1),mediaZoom:number(.1,5),videoStartMs:time(),videoSpeed:number(.1,4),videoLoop:bool,
  scrollDirection:choice('none','down','up','right','left'),scrollFrom:unit(),scrollTo:unit(),scrollStartMs:time(),
  scrollDurationMs:time(),contentLength:number(1,12),children:arrayOf(childSchema,{maxLength:12}),...timing
};
const defaults={
  frameX:.5,frameY:.5,frameScale:.95,frameRotation:0,deviceColor:'#3a3e45',screenColor:'#12151b',shadowEnabled:false,
  enterEffect:'none',exitEffect:'none',enterMs:320,exitMs:320,mediaKind:'auto',mediaSrc:'',mediaFit:'cover',
  mediaX:0,mediaY:0,mediaZoom:1,videoStartMs:0,videoSpeed:1,videoLoop:false,scrollDirection:'none',scrollFrom:0,
  scrollTo:1,scrollStartMs:300,scrollDurationMs:1700,contentLength:1,children:[],durationMs:2400,easing:'linear'
};
const clamp=v=>Math.max(0,Math.min(v,1));
const ratioValues={'16:9':16/9,'16:10':1.6,'21:9':21/9,'4:3':4/3,'1:1':1};
function element(parent,tag,className,text) {
  const node=html(tag,className,text);
  parent.append(node);
  return node;
}

function component(kind,extraSchema,extraDefaults) {
  return {transparentSurface:true,schema:{...schema,...extraSchema},defaults:{...defaults,...extraDefaults},
    build(p,theme,{viewport,spawnChild}){
      const vw=viewport.width??960,vh=viewport.height??540;
      const root=html('section','vdk-device-stage');
      const body=element(root,'div','vdk-device vdk-device-'+kind);
      if(p.shadowEnabled)body.dataset.shadow='true';
      const size=(w,h)=>({width:w+'px',height:h+'px'});
      const aspect=ratioValues[p.aspectRatio]??16/9;
      const portrait=kind==='phone'&&p.orientation==='vertical';
      const stand=kind==='monitor'&&p.showStand;
      const chromeHeight=kind==='browser'?(p.showTabs?34:0)+(p.showAddressBar?38:0):0;
      const targetWidth=kind==='phone'?(portrait?245:510):kind==='browser'?p.windowWidth:680;
      const panelHeight=kind==='phone'?(portrait?505:245):kind==='browser'?p.windowHeight:targetWidth/aspect;
      const baseHeight=stand?90:0;
      const totalHeight=panelHeight+baseHeight;
      const scale=Math.min(vw*.88/targetWidth,vh*.91/totalHeight)*p.frameScale;
      Object.assign(body.style,size(targetWidth,totalHeight));
      body.style.setProperty('--device-color',p.deviceColor);
      body.style.setProperty('--screen-color',p.screenColor);
      Object.assign(body.style,{left:p.frameX*100+'%',top:p.frameY*100+'%'});

      const panel=element(body,'div','vdk-device-panel');
      Object.assign(panel.style,size(targetWidth,panelHeight));
      if(kind==='browser'){
        body.dataset.mode=p.windowTheme;
        panel.style.borderRadius=p.windowRadius+'px';
        const chrome=element(panel,'div','vdk-window-chrome');
        if(p.showTabs){
          const tabs=element(chrome,'div','vdk-window-tabs');
          const buttons=element(tabs,'div','vdk-window-controls');
          for(let i=0;i<3;i++)element(buttons,'i','');
          element(tabs,'span','vdk-window-tab',p.tabName);
        }
        if(p.showAddressBar)element(chrome,'div','vdk-window-address',p.url);
      }else if(stand){
        const mount=element(body,'div','vdk-monitor-mount');
        element(mount,'i','');element(mount,'b','');
      }
      const inset=kind==='browser'?1:kind==='phone'?7:10;
      const screen=element(panel,'div','vdk-device-screen');
      const sw=targetWidth-2*inset,sh=panelHeight-2*inset-chromeHeight;
      if(sh<1)throw invalid('windowHeight','Window height must exceed the chrome height');
      Object.assign(screen.style,{...size(sw,sh),left:inset+'px',top:inset+chromeHeight+'px'});
      if(kind==='phone'){
        body.dataset.orientation=p.orientation;
        if(p.showCamera)element(panel,'i','vdk-phone-camera');
        element(panel,'i','vdk-phone-key');
      }

      const plane=element(screen,'div','vdk-device-plane');
      const layers=[];
      const media=mountScreenMedia(plane,p);
      // Coordinates in each layer are relative to the selected plane, independent of frame transforms.
      const buildLayer=(child,index)=>{
        if(child.endMs!==undefined && child.endMs<(child.startMs??0))
          throw invalid('children['+index+'].endMs','End must be at or after start');
        const space=child.space??(child.id==='C099'&&child.props?.coordinateSpace==='stage'?'stage':'screen');
        const parent=space==='stage'?root:space==='content'?plane:screen;
        const slot=element(parent,'div','vdk-device-slot');
        const w=child.width??1,h=child.height??1;
        const view=spawnChild(child,{width:(space==='stage'?vw:sw)*w,height:(space==='stage'?vh:sh)*h},index);
        slot.append(view.element);
        const place=(width,height)=>{
          Object.assign(slot.style,{...size(width*w,height*h),left:(child.x??0)*width+'px',top:(child.y??0)*height+'px'});
          // A content-space child's design viewport stays stable as the plane is extended.
          const stale=space==='content'&&(width!==sw||height!==sh);
          view.element.style.transform=stale?'scale('+width/sw+','+height/sh+')':'';
          view.element.style.transformOrigin='0 0';
        };
        if(space!=='content')place(space==='stage'?vw:sw,space==='stage'?vh:sh);
        layers.push({space,slot,view,place,start:child.startMs??0,end:child.endMs??Infinity});
      };
      try{p.children.forEach(buildLayer);}catch(error){media?.dispose();layers.forEach(({view})=>view.destroy());throw error;}
      let lastWidth,lastHeight;
      let lastLocal=0,lastRaw=0;
      const linear={...p,easing:'linear'};
      function draw(ms){
        lastRaw=ms;
        const local=progress(ms,linear,theme)*p.durationMs;
        lastLocal=local;
        let visibility=1,scaleFactor=1,offset=0;
        function transition(effect,value){
          if(effect==='none')return;
          visibility*=value;
          if(effect==='scale')scaleFactor*=.86+.14*value;
          if(effect==='slide')offset+=(1-value)*46;
        }
        transition(p.enterEffect,easings.easeOut(p.enterMs?clamp(local/p.enterMs):1));
        transition(p.exitEffect,p.exitMs?clamp((p.durationMs-local)/p.exitMs):1);
        body.style.opacity=String(visibility);
        body.style.transform='translate(-50%, -50%) translateY('+offset+'px) rotate('+p.frameRotation+'deg) scale('+scale*scaleFactor+')';
        const horizontal=p.scrollDirection==='left'||p.scrollDirection==='right';
        const vertical=p.scrollDirection==='up'||p.scrollDirection==='down';
        const node=media?.node;
        const iw=node?.naturalWidth??node?.videoWidth??0,ih=node?.naturalHeight??node?.videoHeight??0;
        const intrinsic=iw&&ih ? horizontal?iw*sh/ih/sw:ih*sw/iw/sh : 1;
        const length=Math.max(p.contentLength,intrinsic);
        const planeW=sw*(horizontal?length:1),planeH=sh*(vertical?length:1);
        if(planeW!==lastWidth||planeH!==lastHeight){
          Object.assign(plane.style,size(planeW,planeH));
          for(const layer of layers)if(layer.space==='content')layer.place(planeW,planeH);
          lastWidth=planeW;lastHeight=planeH;
        }
        const scroll=easings.easeInOut(p.scrollDurationMs?clamp((local-p.scrollStartMs)/p.scrollDurationMs):Number(local>=p.scrollStartMs));
        const amount=p.scrollFrom+(p.scrollTo-p.scrollFrom)*scroll;
        const offsetAt=p.scrollDirection==='up'||p.scrollDirection==='left'?1-amount:amount;
        plane.style.transform='translate('+(-(planeW-sw)*offsetAt)+'px,'+(-(planeH-sh)*offsetAt)+'px)';
        if(node)node.style.transform='translate('+p.mediaX*sw+'px,'+p.mediaY*sh+'px) scale('+p.mediaZoom+')';
        media?.paint(local);
        for(const layer of layers){
          layer.slot.hidden=local<layer.start||local>layer.end;
          layer.view.renderAt(Math.max(0,local-layer.start));
        }
      }
      return {element:root,render:draw,async waitForFrame(){
        await media?.readyToCapture();
        draw(lastRaw);
        await Promise.all(layers.filter(({slot})=>!slot.hidden).map(layer=>layer.view.renderAtAsync(Math.max(0,lastLocal-layer.start))));
      },destroy(){media?.dispose();layers.forEach(({view})=>view.destroy());}};
    }};
}
export const deviceFrames={
  C095:component('phone',{orientation:choice('vertical','horizontal'),showCamera:bool},{orientation:'vertical',showCamera:true}),
  C096:component('monitor',{aspectRatio:choice(...Object.keys(ratioValues)),showStand:bool},{aspectRatio:'16:9',showStand:true}),
  C098:component('browser',{url:{...string(),maxLength:160},tabName:{...string(),maxLength:56},showAddressBar:bool,showTabs:bool,
    windowTheme:choice('light','dark'),windowWidth:number(300,1200),windowHeight:number(180,1000),windowRadius:number(0,60)},
    {url:'example.com',tabName:'새 탭',showAddressBar:true,showTabs:true,windowTheme:'dark',windowWidth:720,windowHeight:438,windowRadius:16})
};
