import {html} from '../core/dom.js';
import {invalid} from '../core/instance.js';
import {string,timing} from '../core/schema.js';

const ns='http://www.w3.org/2000/svg';
const make=(tag,attrs={},value)=>{const el=document.createElementNS(ns,tag);for(const [key,v] of Object.entries(attrs))el.setAttribute(key,v);if(value!==undefined)el.textContent=value;return el;};
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const accent='var(--vdk-accent)',secondary='var(--vdk-secondary)',ink='var(--vdk-text)',paper='var(--vdk-background)';
function stage(){const element=html('section','vdk-stage vdk-expansion vdk-c064'),art=make('svg',{viewBox:'0 0 960 540',preserveAspectRatio:'xMidYMid meet',role:'img'});element.append(art);return {element,art};}
const leftOutline='M 480 135 Q 390 100 225 135 V 415 Q 390 385 480 430 Z';
const rightOutline='M 480 135 Q 570 100 735 135 V 415 Q 570 385 480 430 Z';
const pageTop=117.5;
const pageBottom=430;
const pageCenter=(pageTop+pageBottom)/2;

const C064={
  schema:{
    leftPage:string(),leftPhoto:string(),rightPage:string(),rightPhoto:string(),
    nextLeftPage:string(),nextLeftPhoto:string(),nextRightPage:string(),nextRightPhoto:string(),...timing
  },
  defaults:{
    leftPage:'처음',leftPhoto:'',rightPage:'다음',rightPhoto:'',
    nextLeftPage:'',nextLeftPhoto:'',nextRightPage:'',nextRightPhoto:''
  },
  build(p,_theme,{scope}){
    const {element,art}=stage();
    const book=make('g',{transform:'translate(0 '+(270-pageCenter)+')'});
    const geometry={y:pageTop,height:pageBottom-pageTop,width:255};
    const defs=make('defs');
    book.append(defs);
    if(!p.leftPhoto && !p.leftPage.trim()) throw invalid('leftPage','A page needs a label or a photo');
    if(!p.rightPhoto && !p.rightPage.trim()) throw invalid('rightPage','A page needs a label or a photo');
    function page({outline,x,title,photo,key,fill,textColor}){
      const sheet=make('g',{'data-page':key});
      sheet.append(make('path',{d:outline,fill}));
      if(photo){
        const clip=make('clipPath',{id:scope.idFor(key)});
        clip.append(make('path',{d:outline}));
        defs.append(clip);
        sheet.append(make('image',{href:photo,x,...geometry,preserveAspectRatio:'xMidYMid slice',
          'clip-path':scope.urlFor(key)}));
      }
      sheet.append(make('path',{d:outline,fill:'none',stroke:ink,'stroke-width':3}));
      if(title.trim()){
        const lettering=photo?{fill:'#fff',stroke:'#111','stroke-width':3,'stroke-linejoin':'round','paint-order':'stroke'}
          : {fill:textColor};
        sheet.append(make('text',{x:x+geometry.width/2,y:photo?382:pageCenter,...lettering,
          'font-size':30,'font-weight':600,'text-anchor':'middle','dominant-baseline':'middle'},title));
      }
      book.append(sheet);
      return sheet;
    }
    const left={outline:leftOutline,x:225,fill:secondary,textColor:ink};
    const right={outline:rightOutline,x:480,fill:accent,textColor:paper};
    page({...right,key:'after-right',photo:p.nextRightPhoto || p.rightPhoto,
      title:p.nextRightPage || (p.nextRightPhoto ? '' : p.rightPage)});
    page({...left,key:'before-left',photo:p.leftPhoto,title:p.leftPage});

    const movingFront=page({...right,key:'before-right',photo:p.rightPhoto,title:p.rightPage});
    const movingBack=page({...left,key:'after-left',photo:p.nextLeftPhoto || p.leftPhoto,
      title:p.nextLeftPage || (p.nextLeftPhoto ? '' : p.leftPage)});
    const spineX=480;
    const pageWidth=geometry.width;
    const freeEdge=make('path',{
      'data-turn-edge':'',fill:'none',stroke:ink,'stroke-width':4,'stroke-linecap':'round'
    });
    book.append(freeEdge);
    art.append(book);
    return {element,render:(_,t)=>{
      const angle=Math.PI*ease(t);
      const turn=Math.cos(angle);
      const lift=Math.sin(angle);
      const liftPx=lift*30;
      function place(sheet,width,side){
        // Hold the spine in place while the outer edge lifts and crosses it.
        const shear=-side*liftPx/pageWidth;
        sheet.setAttribute('transform',
          'matrix('+width+' '+shear+' 0 1 '+(spineX*(1-width))+' '+(-spineX*shear)+')');
        sheet.style.visibility=width>1e-8?'visible':'hidden';
      }
      place(movingFront,Math.max(0,turn),1);
      place(movingBack,Math.max(0,-turn),-1);
      const edgeX=spineX+pageWidth*turn;
      freeEdge.setAttribute('d','M '+edgeX+' '+(135-liftPx)+' V '+(415-liftPx));
      freeEdge.style.opacity=String(lift*.85);
    }};
  }
};
export const expansionThree={C064};
