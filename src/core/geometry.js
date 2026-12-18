const clamp01=value=>Math.min(1,Math.max(0,value));
const mix=(a,b,t)=>a+(b-a)*t;

function point(value,path) {
  if(!Array.isArray(value)||value.length!==2||!value.every(Number.isFinite)) {
    throw new TypeError(path+' must contain two finite coordinates');
  }
  return {x:value[0],y:value[1]};
}

function lineAt(points,t) {
  const scaled=t*(points.length-1);
  const index=Math.min(points.length-2,Math.floor(scaled));
  const local=scaled-index;
  const a=points[index];
  const b=points[index+1];
  return {x:mix(a.x,b.x,local),y:mix(a.y,b.y,local),dx:b.x-a.x,dy:b.y-a.y};
}

export function motionPathAt(path,timeProgress) {
  const t=clamp01(timeProgress);
  const points=(path.points??[]).map((value,index)=>point(value,'points['+index+']'));
  if(path.type==='line'||path.type==='polyline') {
    if(points.length<2) throw new TypeError('A line path requires at least two points');
    const sample=lineAt(points,t);
    return {...sample,angleDeg:Math.atan2(sample.dy,sample.dx)*180/Math.PI};
  }
  if(path.type==='quadratic') {
    if(points.length!==3) throw new TypeError('A quadratic path requires three points');
    const [a,b,c]=points;
    const u=1-t;
    const dx=2*u*(b.x-a.x)+2*t*(c.x-b.x);
    const dy=2*u*(b.y-a.y)+2*t*(c.y-b.y);
    return {x:u*u*a.x+2*u*t*b.x+t*t*c.x,y:u*u*a.y+2*u*t*b.y+t*t*c.y,
      angleDeg:Math.atan2(dy,dx)*180/Math.PI};
  }
  if(path.type==='cubic') {
    if(points.length!==4) throw new TypeError('A cubic path requires four points');
    const [a,b,c,d]=points;
    const u=1-t;
    const dx=3*u*u*(b.x-a.x)+6*u*t*(c.x-b.x)+3*t*t*(d.x-c.x);
    const dy=3*u*u*(b.y-a.y)+6*u*t*(c.y-b.y)+3*t*t*(d.y-c.y);
    return {x:u**3*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t**3*d.x,
      y:u**3*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t**3*d.y,
      angleDeg:Math.atan2(dy,dx)*180/Math.PI};
  }
  throw new TypeError('Unsupported motion path type');
}

export function maskClipPath(mask,timeProgress=1) {
  const t=clamp01(timeProgress);
  if(mask.type==='circle') {
    const center=mask.center??[.5,.5];
    const radius=mix(mask.fromRadius??0,mask.radius??.5,t);
    return `circle(${radius*100}% at ${center[0]*100}% ${center[1]*100}%)`;
  }
  if(mask.type==='rectangle') {
    const center=mask.center??[.5,.5];
    const width=(mask.width??1)*t;
    const height=(mask.height??1)*t;
    return `inset(${(center[1]-height/2)*100}% ${(1-center[0]-width/2)*100}% ${(1-center[1]-height/2)*100}% ${(center[0]-width/2)*100}%${mask.radius?` round ${mask.radius}`:''})`;
  }
  if(mask.type==='polygon') {
    const center=mask.center??[.5,.5];
    const points=(mask.points??[]).map((value,index)=>point(value,'points['+index+']'));
    if(points.length<3) throw new TypeError('A polygon mask requires at least three points');
    return 'polygon('+points.map(item=>`${mix(center[0],item.x,t)*100}% ${mix(center[1],item.y,t)*100}%`).join(', ')+')';
  }
  if(mask.type==='custom'&&typeof mask.value==='string'&&mask.value.trim()) return mask.value;
  throw new TypeError('Unsupported mask geometry');
}
