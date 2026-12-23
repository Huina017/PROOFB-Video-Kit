export const videoFrames=Object.freeze({
  long:Object.freeze({format:'long',width:1920,height:1080,centerX:960,centerY:540,aspectRatio:'16:9'}),
  short:Object.freeze({format:'short',width:1080,height:1920,centerX:540,centerY:960,aspectRatio:'9:16'})
});

export function frameAreas(format='long',{safeInset=.06,captionEnabled=false,captionRatio=.18}={}) {
  const frame=videoFrames[format];
  if(!frame)throw new RangeError('Unknown video frame format');
  const insetX=frame.width*safeInset,insetY=frame.height*safeInset;
  const captionHeight=captionEnabled?frame.height*captionRatio:0;
  const captionY=frame.height-insetY-captionHeight;
  const safe=Object.freeze({x:insetX,y:insetY,width:frame.width-2*insetX,height:frame.height-2*insetY});
  return Object.freeze({
    frame:Object.freeze({x:0,y:0,width:frame.width,height:frame.height}),safe,
    content:Object.freeze({x:insetX,y:insetY,width:frame.width-2*insetX,height:Math.max(0,captionY-insetY)}),
    caption:Object.freeze({x:insetX,y:captionEnabled?captionY:frame.height-insetY,width:frame.width-2*insetX,height:captionHeight}),
    overlay:Object.freeze({x:0,y:0,width:frame.width,height:frame.height})
  });
}

export function fitFrame(containerWidth,containerHeight,format='long') {
  const frame=videoFrames[format];
  if(!frame||containerWidth<=0||containerHeight<=0)throw new RangeError('Frame and container dimensions must be positive');
  const scale=Math.min(containerWidth/frame.width,containerHeight/frame.height);
  return Object.freeze({width:frame.width,height:frame.height,scale,offsetX:(containerWidth-frame.width*scale)/2,offsetY:(containerHeight-frame.height*scale)/2});
}

export function anchorRect(bounds,area,anchor='center',offset={x:0,y:0},scale=1) {
  const xFactor=anchor.includes('left')?0:anchor.includes('right')?1:.5;
  const yFactor=anchor.includes('top')?0:anchor.includes('bottom')?1:.5;
  const width=bounds.width*scale,height=bounds.height*scale;
  const x=area.x+area.width*xFactor-width*xFactor+(offset.x??0);
  const y=area.y+area.height*yFactor-height*yFactor+(offset.y??0);
  return {x,y,width,height,scale,transformOrigin:`${xFactor*100}% ${yFactor*100}%`};
}

export function groupBounds(items) {
  if(!items.length)return {x:0,y:0,width:0,height:0};
  const x=Math.min(...items.map(item=>item.x)),y=Math.min(...items.map(item=>item.y));
  const right=Math.max(...items.map(item=>item.x+item.width)),bottom=Math.max(...items.map(item=>item.y+item.height));
  return {x,y,width:right-x,height:bottom-y};
}

export function centerGroup(items,area,{shrinkToFit=false}={}) {
  const bounds=groupBounds(items);
  const scale=shrinkToFit?Math.min(1,area.width/Math.max(1,bounds.width),area.height/Math.max(1,bounds.height)):1;
  const dx=area.x+(area.width-bounds.width*scale)/2-bounds.x*scale;
  const dy=area.y+(area.height-bounds.height*scale)/2-bounds.y*scale;
  return {bounds,scale,items:items.map(item=>({...item,x:dx+item.x*scale,y:dy+item.y*scale,width:item.width*scale,height:item.height*scale}))};
}

export function applyFrameLayout(element,format='long',{captionEnabled=false,role='content',safeInset=.06,captionRatio=.18}={}) {
  const frame=videoFrames[format],areas=frameAreas(format,{safeInset,captionEnabled,captionRatio});
  element.dataset.frameFormat=format;element.dataset.frameRole=role;
  element.style.width=frame.width+'px';element.style.height=frame.height+'px';element.style.aspectRatio=frame.width+' / '+frame.height;
  element.style.setProperty('--vdk-frame-width',frame.width+'px');element.style.setProperty('--vdk-frame-height',frame.height+'px');
  element.style.setProperty('--vdk-safe-x',areas.safe.x+'px');element.style.setProperty('--vdk-safe-y',areas.safe.y+'px');
  element.style.setProperty('--vdk-content-x',areas.content.x+'px');element.style.setProperty('--vdk-content-y',areas.content.y+'px');
  element.style.setProperty('--vdk-content-width',areas.content.width+'px');element.style.setProperty('--vdk-content-height',areas.content.height+'px');
  element.style.setProperty('--vdk-caption-y',areas.caption.y+'px');element.style.setProperty('--vdk-caption-height',areas.caption.height+'px');
  element.style.setProperty('--vdk-safe-inset',safeInset*100+'%');
  element.classList.add('vdk-framed','vdk-frame-'+role);
  element.style.overflow='hidden';
  if(role==='content')element.style.padding=`${areas.safe.y}px ${areas.safe.x}px ${areas.safe.y+(captionEnabled?areas.caption.height:0)}px`;
  else element.style.padding='0';
  return areas;
}

export function inspectFrame(element,format='long',{captionEnabled=false,role='content',tolerance=1}={}) {
  const areas=frameAreas(format,{captionEnabled});
  const payload=element.firstElementChild??element;
  const visualRect=payload.getBoundingClientRect();
  let scaleX=1,scaleY=1;
  for(let current=element;current&&current!==document.documentElement;current=current.parentElement){
    const transform=getComputedStyle(current).transform;
    if(transform&&transform!=='none'){
      const matrix=new DOMMatrixReadOnly(transform);
      scaleX*=Math.hypot(matrix.a,matrix.b);scaleY*=Math.hypot(matrix.c,matrix.d);
    }
  }
  const rect={left:0,top:0,right:visualRect.width/Math.max(scaleX,1e-6),bottom:visualRect.height/Math.max(scaleY,1e-6),width:visualRect.width/Math.max(scaleX,1e-6),height:visualRect.height/Math.max(scaleY,1e-6)};
  const fullFrameShell=element.classList.contains('vdk-framed')||rect.width>=areas.frame.width-tolerance&&rect.height>=areas.frame.height-tolerance;
  const region=fullFrameShell?areas.frame:role==='caption'?areas.caption:role==='overlay'?areas.overlay:areas.content;
  const outside=rect.left < region.x-tolerance||rect.top < region.y-tolerance||rect.right > region.x+region.width+tolerance||rect.bottom > region.y+region.height+tolerance;
  const clipped=[];
  for(const node of element.querySelectorAll('p,span,strong,em,h1,h2,h3,label')){
    const style=getComputedStyle(node);
    const clipsX=['hidden','clip','auto','scroll'].includes(style.overflowX)&&style.textOverflow!=='ellipsis';
    const clipsY=['hidden','clip','auto','scroll'].includes(style.overflowY);
    if(node.clientWidth>0&&node.clientHeight>0&&(clipsX&&node.scrollWidth>node.clientWidth+tolerance||clipsY&&node.scrollHeight>node.clientHeight+tolerance))clipped.push(node);
  }
  const imageDistortion=[...element.querySelectorAll('img')].filter(image=>{
    if(image.closest('.vdk-lens'))return false;
    if(!image.naturalWidth||!image.naturalHeight||getComputedStyle(image).objectFit!=='fill')return false;
    const box=image.getBoundingClientRect();
    return box.width>0&&box.height>0&&Math.abs(box.width/box.height-image.naturalWidth/image.naturalHeight)>.015;
  });
  return {outside,captionOverlap:captionEnabled&&role==='content'&&!fullFrameShell&&rect.bottom>areas.caption.y+tolerance,textClipped:clipped.length>0,distortedImages:imageDistortion.length>0,areas,bounds:{x:rect.left,y:rect.top,width:rect.width,height:rect.height},clipped,images:imageDistortion};
}
