import {arrayOf,number,object,string} from '../core/schema.js';
import {invalid} from '../core/instance.js';
import {scene,clamp} from './motion-scene.js';

const ink='var(--vdk-text)', muted='var(--vdk-secondary)', bg='var(--vdk-background)';
const routeColor='#70e5ca';
const colors=['#70e5ca','#ffc477','#bdabff','#8fc8ff','#faa8ac'];
const labelRule={...string(),maxLength:16};

function label(parent,x,y,value,{size=23,anchor='middle',halo=false,fill=ink}={}){
  const node=document.createElementNS(parent.namespaceURI,'text');
  for(const [key,val] of Object.entries({
    x,y,fill,'font-size':size,'font-weight':600,'text-anchor':anchor,'dominant-baseline':'central',
    ...(halo?{stroke:bg,'stroke-width':6,'paint-order':'stroke'}:{})
  }))node.setAttribute(key,val);
  node.textContent=value;
  parent.append(node);
  return node;
}

const stop=object({
  x:{...number(0,1),required:true},
  y:{...number(0,1),required:true},
  label:labelRule
});
const stops={...arrayOf(stop,{required:true,minLength:2,maxLength:12}),check(points,path){
  points.forEach((point,i)=>{
    const previous=points[i-1];
    if(previous&&previous.x===point.x&&previous.y===point.y)
      throw invalid(path+'['+i+']','Consecutive stops must have distinct coordinates');
  });
}};

const C091=scene({stops,routeColor:string()},{stops:[
  {x:.05,y:.75,label:'출발'},
  {x:.24,y:.28,label:'수거'},
  {x:.51,y:.51,label:'환승'},
  {x:.72,y:.22,label:'분류'},
  {x:.95,y:.48,label:'도착'}
],routeColor},(p,{group,line,circle})=>{
  const points=p.stops.map(({x,y,label})=>({x:98+x*764,y:100+y*340,label}));
  const distance=[0];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    distance.push(distance[i-1]+Math.hypot(b.x-a.x,b.y-a.y));
  }
  const total=distance.at(-1);
  const d='M'+points.map(({x,y})=>x+' '+y).join(' L');
  const guide=line(d,muted,5);
  guide.setAttribute('stroke-dasharray','5 11');
  const color=p.routeColor||routeColor;
  const traveled=line(d,color,8);
  traveled.setAttribute('stroke-dasharray',total+' '+total);
  const marks=points.map(({x,y,label:caption})=>{
    const g=group();
    circle(x,y,13,bg,g);
    const pin=circle(x,y,8,muted,g);
    if(caption) label(g,Math.max(179,Math.min(781,x)),y-32,caption,{halo:true,size:19});
    return pin;
  });
  const traveler=group();
  const ring=circle(0,0,23,color,traveler);
  ring.setAttribute('opacity','.24');
  circle(0,0,12,color,traveler);
  circle(0,0,5,bg,traveler);
  return t=>{
    const length=t*total;
    let index=1;
    while(index<distance.length-1&&length>distance[index])index++;
    const fraction=(length-distance[index-1])/(distance[index]-distance[index-1]);
    const from=points[index-1],to=points[index];
    traveler.setAttribute('transform','translate('+(from.x+(to.x-from.x)*fraction)+' '+(from.y+(to.y-from.y)*fraction)+')');
    traveled.setAttribute('stroke-dashoffset',total-length);
    traveled.setAttribute('visibility',t>0?'visible':'hidden');
    marks.forEach((pin,i)=>pin.setAttribute('fill',length>=distance[i]?routeColor:muted));
  };
});

const lane=object({
  label:{...labelRule,required:true},
  start:{...number(0,100),required:true},
  end:{...number(0,100),required:true}
});
const lanes={...arrayOf(lane,{required:true,minLength:2,maxLength:5}),check(rows,path){
  rows.forEach(({start,end},i)=>{
    if(end<=start)throw invalid(path+'['+i+'].end','End must be greater than start');
  });
}};

const C092=scene({lanes},{lanes:[
  {label:'자료 수집',start:0,end:56},
  {label:'화면 제작',start:18,end:85},
  {label:'검수',start:66,end:100}
]},(p,{group,line,box,circle})=>{
  const panel=group();
  const left=303,right=866,top=100,bottom=443,width=right-left;
  const x=value=>left+width*value/100;
  for(const tick of [0,25,50,75,100]){
    const guide=line('M'+x(tick)+' '+top+' V'+bottom,muted,2,panel);
    guide.setAttribute('opacity','.42');
    label(panel,x(tick),bottom+26,tick+'%',{size:16});
  }
  const spacing=(bottom-top-40)/p.lanes.length;
  const bars=p.lanes.map(({label:title,start,end},i)=>{
    const y=top+24+spacing*(i+.5);
    label(panel,left-24,y,title,{anchor:'end',size:18});
    const baseline=line('M'+left+' '+y+' H'+right,muted,2,panel);
    baseline.setAttribute('opacity','.4');
    const track=box(x(start),y-16,x(end)-x(start),32,10,colors[i],panel);
    track.setAttribute('opacity','.24');
    const bar=box(x(start),y-16,0,32,10,colors[i],panel);
    const tip=circle(x(start),y,5,ink,panel);
    return {start,end,bar,tip};
  });
  const cursor=line('M'+left+' '+(top-17)+' V'+bottom,ink,3);
  const head=circle(left,top-17,6,ink);
  return t=>{
    const now=t*100;
    const position=x(now);
    cursor.setAttribute('transform','translate('+(position-left)+' 0)');
    head.setAttribute('cx',position);
    bars.forEach(({start,end,bar,tip})=>{
      const progress=clamp((now-start)/(end-start));
      bar.setAttribute('width',(x(end)-x(start))*progress);
      tip.setAttribute('cx',x(start+(end-start)*progress));
      tip.setAttribute('visibility',now>=start&&now<end?'visible':'hidden');
    });
  };
});

export const expansionNine={C091,C092};
