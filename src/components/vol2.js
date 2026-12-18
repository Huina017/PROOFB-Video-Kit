import {particleDissolution} from '../cells/particle-dissolution.js';
import {speechBubble} from '../cells/speech-bubble.js';
import {iconShape} from '../cells/index.js';
import {effects,segmentText} from '../animations/index.js';
import {html,svg,picture,place} from '../core/dom.js';
import {randomAt} from '../core/random.js';
import {string,number,choice,object,arrayOf,anchor,timing,color,accent,secondary} from '../core/schema.js';

const clamp=value=>Math.min(1,Math.max(0,value));
const mix=(from,to,t)=>from+(to-from)*t;
const local=(t,start=0,end=1)=>clamp((t-start)/(end-start||1));
const bool={type:'boolean'};
const integer=(min,max)=>({...number(min,max),integer:true});
const strings=(minimum=1)=>arrayOf(string(true),{required:true,minLength:minimum});
const points=(minimum=2)=>arrayOf(anchor,{required:true,minLength:minimum});
const item=(properties)=>object(properties);
const items=(properties,minimum=1)=>arrayOf(item(properties),{required:true,minLength:minimum});

function stage(id,className='') {
  const element=html('section',`vdk-stage vdk-vol2 vdk-${id.toLowerCase()} ${className}`.trim());
  element.dataset.componentId=id;
  return element;
}

function scene(content,image,modifier='') {
  const element=html('div',`vdk-v2-scene ${modifier}`.trim());
  if(image) element.append(picture(image,content||'', 'cover'));
  element.append(html('strong','',content));
  return element;
}

function setTransform(element,{x=0,y=0,scale=1,rotate=0}={}) {
  element.style.transform=`translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;
}

const C021=speechBubble;

const C022={
  schema:{fromText:string(),toText:string(),fromImage:string(),toImage:string(),center:anchor,
    direction:choice('expand','contract'),startRadius:number(0,160),endRadius:number(0,160),...timing},
  defaults:{fromText:'CHAPTER 01',toText:'CHAPTER 02',fromImage:'',toImage:'',center:[.5,.5],direction:'expand',startRadius:0,endRadius:150},
  build(p) {
    const element=stage('C022','vdk-iris');
    const from=scene(p.fromText,p.fromImage,'from');
    const to=scene(p.toText,p.toImage,'to');
    element.append(from,to);
    return {element,render:(_,t)=>{
      const radius=mix(p.startRadius,p.endRadius,t);
      if(p.direction==='expand') {
        to.style.clipPath=`circle(${radius}% at ${p.center[0]*100}% ${p.center[1]*100}%)`;
        from.style.clipPath='none';
      } else {
        from.style.clipPath=`circle(${mix(p.endRadius,p.startRadius,t)}% at ${p.center[0]*100}% ${p.center[1]*100}%)`;
        to.style.clipPath='none';
      }
      from.style.visibility=t>=1&&p.direction==='expand'?'hidden':'visible';
    }};
  }
};

const C023=particleDissolution;

const emotions=['neutral','happy','sad','angry','surprised','embarrassed','tired','shy'];
const C025={
  schema:{name:string(),emotion:choice(...emotions),intensity:number(0,100),bodyMotion:choice('none','bounce','shake','sway'),
    skinColor:string(),hairColor:string(),shirtColor:string(),...timing},
  defaults:{name:'Mina',emotion:'happy',intensity:82,bodyMotion:'bounce',skinColor:'#D4D4D4',hairColor:'#262626',shirtColor:secondary},
  build(p) {
    const element=stage('C025','vdk-character');
    const body=html('div','vdk-character-body');
    body.style.setProperty('--skin',p.skinColor); body.style.setProperty('--hair',p.hairColor); body.style.setProperty('--shirt',p.shirtColor);
    const face=html('div','vdk-character-face');
    face.append(html('i','brow left'),html('i','brow right'),html('i','eye left'),html('i','eye right'),
      html('i','cheek left'),html('i','cheek right'),html('i','mouth'),html('i','tear left'),html('i','tear right'));
    for(const side of ['left','right']) {
      const eye=face.querySelector('.eye.'+side);
      eye.append(html('i','pupil'));
      body.append(html('i','vdk-character-arm '+side));
    }
    face.append(html('i','vdk-character-fringe'),html('i','vdk-character-nose'));
    body.append(face,html('div','vdk-character-torso'),html('i','vdk-character-neck'));
    const symbol = p.emotion==='angry' ? html('span','','💢')
      : p.emotion==='tired' ? iconShape('sleep') : p.emotion==='surprised' ? iconShape('alert') : null;
    const fx = symbol ? html('div','vdk-character-fx') : null;
    element.append(body);
    if(fx){
      fx.setAttribute('aria-hidden','true');
      fx.append(symbol);
      element.append(fx);
    }
    return {element,render:(_,t)=>{
      const strength=t*p.intensity/100;
      element.dataset.emotion=p.emotion==='tired'||strength>.08?p.emotion:'neutral';
      body.style.setProperty('--strength',strength);
      const wave=Math.sin(t*Math.PI*4)*strength;
      const move=p.bodyMotion==='bounce'?{y:-Math.abs(wave)*10}:p.bodyMotion==='shake'?{x:wave*8}:p.bodyMotion==='sway'?{rotate:wave*5}:{};
      setTransform(body,move);
      if(fx){
        fx.style.opacity=local(strength,.35,.7);
        fx.style.scale=.65+.35*strength;
      }
    }};
  }
};

const C026={
  schema:{min:number(),max:number(),value:number(),unit:string(),ticks:integer(2,20),fillColor:string(),...timing},
  defaults:{min:-20,max:50,value:34,unit:'°C',ticks:8,fillColor:'var(--vdk-primary)'},
  build(p) {
    if(p.max<=p.min) throw new RangeError('max must be greater than min');
    const element=stage('C026','vdk-thermometer');
    const scale=html('div','vdk-thermometer-scale');
    const instrument=html('div','vdk-thermometer-body'); instrument.style.setProperty('--liquid',p.fillColor);
    const tube=html('div','vdk-thermometer-tube');
    const liquid=html('i','vdk-thermometer-liquid'); liquid.style.background=p.fillColor;
    tube.append(liquid); instrument.append(tube,html('i','vdk-thermometer-bulb'));
    const ticks=html('div','vdk-thermometer-ticks');
    for(let i=0;i<p.ticks;i++) {
      const tick=html('i','');
      tick.append(html('span','',Math.round(mix(p.max,p.min,i/(p.ticks-1)))+p.unit));
      ticks.append(tick);
    }
    const value=html('strong','vdk-thermometer-readout');
    instrument.append(value); scale.append(instrument,ticks); element.append(scale);
    const ratio=clamp((p.value-p.min)/(p.max-p.min));
    return {element,render:(_,t)=>{
      liquid.style.transform=`scaleY(${ratio*t})`;
      value.textContent=(p.min+(p.value-p.min)*t).toFixed(0)+p.unit;
      instrument.style.filter=`drop-shadow(0 1px 0 ${p.fillColor})`;
    }};
  }
};

const C029={
  schema:{options:arrayOf(item({id:string(true),label:string(true),content:string(true)}),{required:true,minLength:2,maxLength:12}),answer:string(),waitSeconds:number(0,30),
    direction:choice('up','down','left','right'),coverColor:string(),...timing},
  defaults:{options:[{id:'a',label:'A',content:'Observe'},{id:'b',label:'B',content:'Compare'},{id:'c',label:'C',content:'Decide'}],answer:'b',waitSeconds:3,direction:'up',coverColor:secondary},
  build(p) {
    const element=stage('C029','vdk-choice');
    const grid=html('div','vdk-choice-grid');
    const cards=p.options.map((option,index)=>{
      const card=html('article','vdk-choice-card');
      const content=html('strong','',option.content); const cover=html('div','vdk-choice-cover',option.label+' · '+option.content); cover.style.background=p.coverColor;
      card.append(content,cover); grid.append(card); return {card,cover,option,index};
    });
    element.append(grid);
    return {element,render:(ms,t)=>cards.forEach(({card,cover,option,index})=>{
      const wait = p.waitSeconds * 1000;
      const reveal = wait ? clamp((ms - (p.delayMs ?? 0) - wait) / Math.max(1,(p.durationMs ?? wait + 900) - wait)) : t;
      const q=local(reveal,index/cards.length*.55,.48+index/cards.length*.52);
      const vector={up:[0,-105],down:[0,105],left:[-105,0],right:[105,0]}[p.direction];
      cover.style.translate=`${vector[0]*q}% ${vector[1]*q}%`;
      card.dataset.answer=String(option.id===p.answer&&reveal>.78);
    })};
  }
};

const C030={
  schema:{headers:strings(1),rows:arrayOf(arrayOf(string(),{required:true,minLength:1}),{required:true,minLength:1}),
    revealBy:choice('row','column','cell'),highlightCells:strings(0),color:string(),...timing},
  defaults:{headers:['LEVEL','ACCESS','STATUS'],rows:[['01','Basic','Open'],['02','Plus','Review'],['03','Pro','Ready']],revealBy:'row',highlightCells:['2:2'],color:accent},
  build(p) {
    const element=stage('C030','vdk-data-table');
    const table=html('table','');
    const header=html('tr',''); p.headers.forEach(value=>header.append(html('th','',value))); table.append(header);
    const cells=[];
    p.rows.forEach((row,r)=>{const tr=html('tr',''); p.headers.forEach((_,c)=>{const td=html('td','',row[c]??''); td.dataset.key=`${r}:${c}`; if(p.highlightCells.includes(td.dataset.key)) td.style.setProperty('--cell-accent',p.color); tr.append(td); cells.push({td,r,c});}); table.append(tr);});
    element.append(table);
    return {element,render:(_,t)=>cells.forEach(({td,r,c},index)=>{
      const order=p.revealBy==='row'?r:p.revealBy==='column'?c:index;
      const count=p.revealBy==='row'?p.rows.length:p.revealBy==='column'?p.headers.length:cells.length;
      const q=local(t,order/count*.6,.42+order/count*.58); td.style.opacity=q; td.style.translate=`0 ${(1-q)*10}px`;
    })};
  }
};

const C031={
  schema:{text:string(true),shape:choice('circle','rectangle','oval'),inkColor:string(),angleDeg:number(-45,45),position:anchor,...timing},
  defaults:{text:'APPROVED',shape:'oval',inkColor:'var(--vdk-text)',angleDeg:-9,position:[.5,.5]},
  build(p) {
    const element=stage('C031','vdk-stamp-stage');
    const stamp=place(html('div',`vdk-stamp vdk-stamp-${p.shape}`,p.text),p.position); stamp.style.color=p.inkColor;
    element.append(stamp);
    return {element,render:(_,t)=>{
      const hit=local(t,0,.62);
      const scale=hit<1?mix(3.2,.82,hit):mix(.82,1,local(t,.62,1));
      stamp.style.opacity=local(t,0,.12); stamp.style.transform=`translate(-50%,-50%) rotate(${mix(p.angleDeg-18,p.angleDeg,t)}deg) scale(${scale})`;
    }};
  }
};

const C032={
  schema:{sourceType:choice('image','text'),image:string(),text:string(),orientation:choice('horizontal','vertical'),paperColor:string(),inkColor:string(),rollerColor:string(),...timing},
  defaults:{sourceType:'image',image:'',text:'Your message here',orientation:'horizontal',paperColor:'#F5F5F5',inkColor:'#111111',rollerColor:'#737373'},
  build(p) {
    const element=stage('C032',`vdk-scroll ${p.orientation}`);
    const paper=html('article','vdk-scroll-paper'); paper.style.background=p.paperColor; paper.style.color=p.inkColor;
    if(p.sourceType==='text') paper.append(html('p','vdk-scroll-text',p.text));
    else if(p.image) paper.append(picture(p.image,'','contain'));
    const first=html('i','vdk-scroll-roller first'); const last=html('i','vdk-scroll-roller last'); first.style.background=last.style.background=p.rollerColor;
    const roll=html('div','vdk-scroll-assembly');
    roll.append(paper,first,last);
    element.append(roll);
    return {element,render:(_,t)=>{
      const inset=(1-t)*48;
      const horizontal=p.orientation==='horizontal';
      paper.style.clipPath=horizontal?`inset(0 ${inset}% 0 ${inset}%)`:`inset(${inset}% 0 ${inset}% 0)`;
      first.style[horizontal?'left':'top']=inset+'%';
      last.style[horizontal?'right':'bottom']=inset+'%';
    }};
  }
};

const C033={
  schema:{items:items({id:string(true),label:string(true),icon:string(),image:string()}),targets:strings(0),
    saturation:number(0,1),brightness:number(0,2),opacity:number(0,1),...timing},
  defaults:{items:[{id:'a',label:'Keep',icon:'●'},{id:'b',label:'Exclude',icon:'◆'},{id:'c',label:'Compare',icon:'▲'}],targets:['b'],opacity:.48},
  build(p) {
    const element=stage('C033','vdk-desaturation');
    const row=html('div','vdk-filter-row');
    const cards=p.items.map(entry=>{
      const card=html('article','vdk-filter-card');
      card.dataset.id=entry.id;
      if(entry.image)card.append(picture(entry.image,''));
      card.append(iconShape(entry.icon),html('span','',entry.label));
      row.append(card);
      return card;
    });
    element.append(row);
    return {element,render:(_,t)=>cards.forEach(card=>{
      const selected=p.targets.includes(card.dataset.id); const q=selected?t:0;
      card.style.opacity=mix(1,p.opacity,q);
    })};
  }
};

const C034={
  schema:{groups:strings(2),item:string(true),fromGroup:integer(0,9),toGroup:integer(0,9),path:choice('line','arc'),color:string(),...timing},
  defaults:{groups:['TEAM A','TEAM B'],item:'MEMBER',fromGroup:0,toGroup:1,path:'arc',color:accent},
  build(p) {
    const element=stage('C034','vdk-transfer');
    const groups=html('div','vdk-transfer-groups');
    const gap=3.6;
    const zoneWidth=(90-gap*(p.groups.length-1))/p.groups.length;
    const center=index=>5+zoneWidth/2+Math.min(index,p.groups.length-1)*(zoneWidth+gap);
    element.style.setProperty('--transfer-zone-width',zoneWidth+'%');
    const zones=p.groups.map((label,index)=>{const zone=html('section','vdk-transfer-zone');zone.dataset.index=index;zone.append(html('strong','',label),html('div','vdk-transfer-slots'));groups.append(zone);return zone;});
    const token=html('div','vdk-transfer-token',p.item); token.style.background=p.color; element.append(groups,token);
    return {element,render:(_,t)=>{
      const x=mix(center(p.fromGroup),center(p.toGroup),t); const y=p.path==='arc'?68-Math.sin(t*Math.PI)*38:68;
      Object.assign(token.style,{left:x+'%',top:y+'%'});
      zones.forEach((zone,index)=>zone.dataset.active=String(index===(t<.78?p.fromGroup:p.toGroup)));
    }};
  }
};

const C035={
  schema:{steps:strings(2),icon:string(),direction:choice('up','down'),jump:number(0,80),currentStep:integer(0,20),color:string(),...timing},
  defaults:{steps:['START','LEVEL 1','LEVEL 2','MASTER'],icon:'star',direction:'up',jump:34,currentStep:3,color:color},
  build(p) {
    const element=stage('C035','vdk-staircase');
    const stairs=html('div','vdk-stairs'); stairs.style.setProperty('--stair-color',p.color);
    const blocks=p.steps.map((label,index)=>{const block=html('div','vdk-stair',label);block.style.height=(28+index*60/(p.steps.length-1))+'%';stairs.append(block);return block;});
    const marker=html('div','vdk-stair-marker');
    const star=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
    star.append(svg('path',{d:'M12 1l3.2 7 7.8 1-5.7 5.5 1.4 7.8L12 18.5l-6.7 3.8 1.4-7.8L1 9l7.8-1z',fill:'currentColor'}));
    marker.append(!p.icon || p.icon==='star'?star:iconShape(p.icon)); stairs.append(marker); element.append(stairs);
    return {element,render:(_,t)=>{
      const target=Math.min(p.steps.length-1,p.currentStep); const travel=(p.direction==='up'?target:(p.steps.length-1-target))*t;
      const index=Math.min(p.steps.length-1,Math.floor(travel+.0001)); const fraction=travel-index;
      const next = Math.min(index+1,blocks.length-1);
      const x = (mix(index,next,fraction)+.5)/blocks.length*100;
      const base = mix(parseFloat(blocks[index].style.height),parseFloat(blocks[next].style.height),fraction);
      marker.style.left = x+'%';
      marker.style.bottom = 'calc('+base+'% + '+Math.sin(fraction*Math.PI)*p.jump+'px)';
      blocks.forEach((block,i)=>block.dataset.active=String(i<=travel+.01));
    }};
  }
};

const C036={
  schema:{year:integer(1970,2200),month:integer(1,12),startDay:integer(1,31),endDay:integer(1,31),
    highlights:arrayOf(integer(1,31),{required:true}),markStyle:choice('fill','check','x'),color:string(),...timing},
  defaults:{year:2026,month:12,startDay:3,endDay:12,highlights:[7,12],markStyle:'check',color:accent},
  build(p) {
    const element=stage('C036','vdk-calendar');
    const grid=html('div','vdk-calendar-grid');
    'SMTWTFS'.split('').forEach(day=>grid.append(html('b','vdk-calendar-weekday',day)));
    const first=new Date(Date.UTC(p.year,p.month-1,1)).getUTCDay(); const total=new Date(Date.UTC(p.year,p.month,0)).getUTCDate();
    for(let i=0;i<first;i++) grid.append(html('span','vdk-calendar-empty'));
    const days=[];
    for(let day=1;day<=total;day++){const cell=html('span','vdk-calendar-day',day);cell.dataset.day=day;grid.append(cell);days.push(cell);}
    element.append(grid);
    return {element,render:(_,t)=>days.forEach((cell,index)=>{
      const day=index+1; const inRange=day>=p.startDay&&day<=p.endDay;
      const q=inRange?local(t,(day-p.startDay)/Math.max(1,p.endDay-p.startDay+1)*.62,.42+(day-p.startDay)/Math.max(1,p.endDay-p.startDay+1)*.58):0;
      const highlighted=p.highlights.includes(day)&&q>.8;
      cell.style.setProperty('--mark',highlighted?p.color:'#FFFFFF');
      cell.dataset.marked=String(q>.45);
      cell.dataset.style=p.markStyle;
      cell.dataset.highlight=String(highlighted);
    })};
  }
};

const C037={
  schema:{count:integer(2,80),value:number(),min:number(),max:number(),threshold:number(),thresholdText:{...string(),maxLength:24},
    activeColor:string(),warningColor:string(),inactiveColor:string(),...timing},
  defaults:{count:24,value:68,min:0,max:100,threshold:60,thresholdText:'THRESHOLD',activeColor:'var(--vdk-primary)',warningColor:'var(--vdk-accent)',inactiveColor:'var(--vdk-secondary)'},
  build(p) {
    if(p.max<=p.min) throw new RangeError('max must be greater than min');
    const element=stage('C037','vdk-segmented');
    const bar=html('div','vdk-segment-bar'); const segments=Array.from({length:p.count},()=>{const segment=html('i','');bar.append(segment);return segment;});
    const threshold=html('span','vdk-segment-threshold');
    bar.append(threshold);
    if(p.thresholdText)bar.append(html('span','vdk-segment-threshold-label',p.thresholdText));
    element.append(bar,html('strong','vdk-segment-value'));
    const ratio=clamp((p.value-p.min)/(p.max-p.min)); const thresholdRatio=clamp((p.threshold-p.min)/(p.max-p.min));
    bar.style.setProperty('--threshold-position',(thresholdRatio*100)+'%');
    bar.style.setProperty('--threshold-label-shift',thresholdRatio<.18?'0%':thresholdRatio>.82?'-100%':'-50%');
    return {element,render:(_,t)=>{
      const current=ratio*t; segments.forEach((segment,index)=>{const filled=(index+.5)/p.count<=current;segment.style.background=filled?(current>=thresholdRatio?p.activeColor:p.warningColor):p.inactiveColor;segment.style.opacity=filled?1:.22;});
      element.querySelector('.vdk-segment-value').textContent=Math.round(mix(p.min,p.value,t));
    }};
  }
};

const C038={
  schema:{content:string(),image:string(),panels:integer(1,2),direction:choice('horizontal','vertical'),
    doorColor:string(),interiorColor:string(),lightColor:string(),...timing},
  defaults:{content:'A new scene is waiting inside.',image:'',direction:'horizontal',doorColor:'var(--vdk-secondary)',interiorColor:'var(--vdk-background)'},
  build(p) {
    const element=stage('C038',`vdk-door ${p.direction} double`);
    const interior=html('div','vdk-door-interior');
    if(p.interiorColor!=='var(--vdk-background)')interior.style.backgroundColor=p.interiorColor;
    if(p.image)interior.append(picture(p.image,''));
    interior.append(html('p','',p.content));
    const doors=Array.from({length:2},(_,index)=>{const door=html('div','vdk-door-panel');door.dataset.side=index===0?'first':'last';door.style.background=p.doorColor;door.append(html('i','vdk-door-handle'));return door;});
    element.append(interior,...doors);
    return {element,render:(_,t)=>{
      const q=local(t,.08,.92);
      doors.forEach((door,index)=>{
        if(p.direction==='horizontal') door.style.transform=`translateX(${(index===0?-1:1)*q*102}%) rotateY(${(index===0?1:-1)*Math.sin(q*Math.PI)*20}deg)`;
        else door.style.transform=`translateY(${(index===0?-1:1)*q*102}%)`;
      });
    }};
  }
};

const C039={
  schema:{items:items({text:string(true),status:choice('pass','fail','pending'),icon:string()}),accentColor:string(),...timing},
  defaults:{items:[{text:'Priority access',status:'pass',icon:'◆'},{text:'Flexible schedule',status:'pass',icon:'◐'},{text:'Final review',status:'pending',icon:'□'}],accentColor:color},
  build(p) {
    const element=stage('C039','vdk-checklist');
    const list=html('div','vdk-checklist-list');
    const rows=p.items.map((entry,index)=>{const row=html('article','vdk-check-row');row.dataset.status=entry.status;const mark=html('b','vdk-check-mark');mark.append(iconShape(entry.status==='pass'?'check':entry.status==='fail'?'cross':'circle'));row.append(iconShape(entry.icon||'diamond'),html('span','',entry.text),mark);row.style.setProperty('--check-accent',p.accentColor);list.append(row);return {row,mark,index};});
    element.append(list);
    return {element,render:(_,t)=>rows.forEach(({row,mark,index})=>{const q=local(t,index/rows.length*.6,.42+index/rows.length*.58);row.style.opacity=q;row.style.translate=`${(1-q)*28}px 0`;mark.style.scale=q>.65?1+(1-q)*.5:0;})};
  }
};

const C040={
  schema:{startMinutes:number(0,1439),endMinutes:number(0,1439),showSeconds:bool,direction:choice('forward','reverse'),color:string(),...timing},
  defaults:{startMinutes:540,endMinutes:1020,showSeconds:true,direction:'forward',color:color},
  build(p) {
    const element=stage('C040','vdk-clock-layout');
    const clock=html('div','vdk-clock-face'); clock.style.color=p.color;
    for(let i=0;i<12;i++){const tick=html('i','vdk-clock-tick');tick.style.rotate=(i*30)+'deg';clock.append(tick);}
    const hour=html('i','vdk-clock-hand hour'); const minute=html('i','vdk-clock-hand minute'); const second=html('i','vdk-clock-hand second');
    clock.append(hour,minute,second,html('i','vdk-clock-pin'));
    const readout=html('strong','vdk-clock-readout'); element.append(clock,readout);
    return {element,render:(_,t)=>{
      const q=p.direction==='reverse'?1-t:t; const minutes=mix(p.startMinutes,p.endMinutes,q); const hours=minutes/60;
      hour.style.rotate=(hours*30)+'deg'; minute.style.rotate=((minutes%60)*6)+'deg'; second.style.rotate=(t*360*8)+'deg'; second.hidden=!p.showSeconds;
      const normalized=((Math.round(minutes)%1440)+1440)%1440; readout.textContent=String(Math.floor(normalized/60)).padStart(2,'0')+':'+String(normalized%60).padStart(2,'0');
    }};
  }
};

const C042={
  schema:{levels:items({label:string(true),icon:string(true),color:string(true)}),fromIndex:integer(0,20),toIndex:integer(0,20),glow:number(0,60),...timing},
  defaults:{levels:[{label:'BRONZE',icon:'Ⅰ',color:'#525252'},{label:'SILVER',icon:'Ⅱ',color:'#737373'},{label:'GOLD',icon:'Ⅲ',color:'#A3A3A3'},{label:'STAR',icon:'★',color:'#D4D4D4'}],fromIndex:0,toIndex:3,glow:0},
  build(p) {
    const element=stage('C042','vdk-promotion');
    const badge=html('div','vdk-promotion-badge'); const icon=html('b',''); const label=html('strong',''); badge.append(icon,label);
    element.append(badge);
    return {element,render:(_,t)=>{
      const raw=mix(Math.min(p.fromIndex,p.levels.length-1),Math.min(p.toIndex,p.levels.length-1),t); const index=Math.round(raw); const level=p.levels[index];
      if(icon.dataset.icon!==level.icon){icon.replaceChildren(iconShape(level.icon));icon.dataset.icon=level.icon;} label.textContent=level.label; badge.style.setProperty('--badge-color',level.color);badge.style.filter=`drop-shadow(0 0 ${Math.sin(t*Math.PI)*p.glow}px ${level.color})`;badge.style.scale=.96+.04*t;

    }};
  }
};

const C043={
  schema:{image:string(),name:string(true),role:string(),description:string(),layout:choice('left','right','stack'),accentColor:string(),...timing},
  defaults:{image:'',name:'Alex Kim',role:'Creative Director',description:'Stories, systems, and motion design.',layout:'left',accentColor:color},
  build(p) {
    const element=stage('C043',`vdk-profile ${p.layout}`); element.style.setProperty('--profile-accent',p.accentColor);
    const visual=p.image?picture(p.image,p.name):html('div','vdk-profile-placeholder',p.name.split(/\s+/).map(part=>part[0]).join('').slice(0,2));
    visual.classList.add('vdk-profile-image');
    const copy=html('article','vdk-profile-copy'); const name=html('h2','',p.name);const role=html('strong','',p.role);const description=html('p','',p.description);copy.append(name,role,description);element.append(visual,copy);
    return {element,render:(_,t)=>{
      const portrait=local(t,0,.32);
      visual.style.opacity=portrait;
      visual.style.scale=.94+.06*portrait;
      for(const [node,start,end] of [[name,.32,.54],[role,.54,.75],[description,.75,1]]){
        const progress=local(t,start,end);
        node.style.opacity=progress;
        node.style.translate=`0 ${(1-progress)*8}px`;
      }
    }};
  }
};

const C044={
  schema:{items:items({title:string(true),text:string(),icon:string(),color:string()}),columns:integer(1,6),gap:number(0,48),...timing},
  defaults:{items:[{title:'Sunrise',text:'Warm start',icon:'●',color:'var(--vdk-primary)'},{title:'Bloom',text:'Growth',icon:'✦',color:'var(--vdk-primary)'},{title:'Flow',text:'Momentum',icon:'≈',color:'var(--vdk-primary)'},{title:'Signal',text:'Clarity',icon:'◆',color:'var(--vdk-primary)'}],columns:2,gap:14},
  build(p) {
    const element=stage('C044','vdk-card-grid');
    const grid=html('div','vdk-v2-cards');grid.style.gridTemplateColumns=`repeat(${p.columns},minmax(0,1fr))`;grid.style.gap=p.gap+'px';
    const cards=p.items.map((entry,index)=>{const card=html('article','vdk-v2-card');card.style.setProperty('--card-color',entry.color||color);card.append(iconShape(entry.icon),html('h3','',entry.title),html('p','',entry.text||''));grid.append(card);return {card,index};});element.append(grid);
    return {element,render:(_,t)=>cards.forEach(({card,index})=>{const q=local(t,index/cards.length*.58,.5+index/cards.length*.5);card.style.opacity=q;card.style.scale=.72+.28*q;card.style.rotate=((1-q)*(index%2?-1:1))+'deg';})};
  }
};

const C046={
  schema:{quote:string(true),attribution:string(),source:string(),markStyle:choice('curly','line','minimal'),align:choice('left','center','right'),color:string(),...timing},
  defaults:{quote:'Good design makes a complex idea feel clear.',attribution:'Design principle',source:'Video Design Kit',markStyle:'curly',align:'left',color:accent},
  build(p) {
    const element=stage('C046',`vdk-quote ${p.align} ${p.markStyle}`);element.style.setProperty('--quote-color',p.color);
    const mark=html('b','vdk-quote-mark',p.markStyle==='curly'?'“':'');
    const copy=html('blockquote','');const words=segmentText(p.quote,'word').map(word=>{const span=html('span','',word);copy.append(span);return span;});
    const cite=html('cite','',p.attribution+(p.source?' · '+p.source:''));element.append(mark,copy,cite);
    return {element,render:(_,t)=>{mark.style.opacity=local(t,0,.2);words.forEach((word,index)=>{const q=local(t,.12+index/words.length*.58,.48+index/words.length*.52);word.style.opacity=q;word.style.translate=`0 ${(1-q)*12}px`;});cite.style.opacity=local(t,.7,1);}};
  }
};

const C047={
  schema:{regions:items({id:string(true),label:string(),points:points(3)}),highlightIds:strings(0),fill:string(),stroke:string(),...timing},
  defaults:{regions:[
    {id:'west',label:'West',points:[[.21,.23],[.28,.15],[.36,.19],[.33,.32],[.4,.42],[.36,.56],[.39,.68],[.31,.76],[.23,.72],[.22,.64],[.13,.61],[.16,.53],[.09,.48],[.13,.42],[.11,.33],[.18,.34]]},
    {id:'central',label:'Central',points:[[.36,.19],[.44,.13],[.51,.17],[.58,.14],[.64,.22],[.61,.33],[.66,.45],[.61,.56],[.65,.68],[.56,.72],[.5,.83],[.43,.79],[.39,.68],[.36,.56],[.4,.42],[.33,.32]]},
    {id:'east',label:'East',points:[[.64,.22],[.72,.19],[.77,.26],[.85,.24],[.91,.33],[.87,.41],[.93,.47],[.87,.53],[.88,.59],[.81,.62],[.78,.71],[.71,.76],[.65,.68],[.61,.56],[.66,.45],[.61,.33]]}],highlightIds:['central'],fill:'var(--vdk-primary)',stroke:'var(--vdk-text)'},
  build(p) {
    const element=stage('C047','vdk-region-map');
    const map=svg('svg',{viewBox:'0 0 100 70',role:'img','aria-label':'Region map'});
    const regions=p.regions.map(region=>{const polygon=svg('polygon',{points:region.points.map(([x,y])=>`${x*100},${y*70}`).join(' '),'data-id':region.id,'stroke-linejoin':'round'});const label=svg('text',{x:region.points.reduce((sum,v)=>sum+v[0],0)/region.points.length*100,y:region.points.reduce((sum,v)=>sum+v[1],0)/region.points.length*70,'text-anchor':'middle'});label.textContent=region.label||region.id;map.append(polygon,label);return {polygon,label,region};});element.append(map);
    return {element,render:(_,t)=>regions.forEach(({polygon,label,region},index)=>{const selected=p.highlightIds.includes(region.id);const q=selected?local(t,.12+index*.04,.72):0;polygon.style.fill=selected?`color-mix(in srgb, ${p.fill} ${20+80*q}%, var(--vdk-background))`:'color-mix(in srgb,var(--vdk-secondary) 28%,var(--vdk-background))';polygon.style.stroke=p.stroke;polygon.style.strokeWidth=selected?.44+q*.38:.44;label.style.opacity=.35+.65*q;})};
  }
};

const C049={
  schema:{beforeImage:string(),afterImage:string(),beforeLabel:string(),afterLabel:string(),direction:choice('horizontal','vertical'),
    startRatio:number(0,1),ratio:number(0,1),handleColor:string(),...timing},
  defaults:{beforeImage:'',afterImage:'',direction:'horizontal',startRatio:0,handleColor:'#ffffff'},
  build(p) {
    const element=stage('C049',`vdk-before-after ${p.direction}`);
    const before=p.beforeImage?picture(p.beforeImage,'BEFORE'):scene('BEFORE','','before-fallback');
    const after=p.afterImage?picture(p.afterImage,'AFTER'):scene('AFTER','','after-fallback');
    before.classList.add('vdk-compare-layer','before');after.classList.add('vdk-compare-layer','after');
    const labels=html('div','vdk-compare-labels');
    const afterLabel=html('b','','AFTER'), beforeLabel=html('b','','BEFORE');
    if(p.direction==='vertical')beforeLabel.style.alignSelf='end';
    labels.append(afterLabel,beforeLabel);
    const handle=html('i','vdk-compare-handle');
    const grip=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
    grip.append(svg('path',{d:'M4 12h16M8 8l-4 4 4 4m8-8 4 4-4 4',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round'}));
    handle.append(grip);handle.style.setProperty('--handle-color',p.handleColor);element.append(before,after,labels,handle);
    function draw(ratio) {
      afterLabel.style.visibility=ratio>0?'visible':'hidden';
      before.style.visibility=ratio<1?'visible':'hidden';
      const stageBounds=element.getBoundingClientRect();
      const labelBounds=beforeLabel.getBoundingClientRect();
      const horizontal=p.direction==='horizontal';
      const sweepLength=horizontal?stageBounds.width:stageBounds.height;
      const labelStart=horizontal?labelBounds.left-stageBounds.left:labelBounds.top-stageBounds.top;
      const reachedLabel=sweepLength>0&&ratio>0&&ratio*sweepLength>=labelStart-8;
      beforeLabel.style.visibility=ratio<1&&!reachedLabel?'visible':'hidden';
      const offset=(ratio*100)+'%';
      const covered=(1-ratio)*100;
      if(p.direction==='horizontal'){
        after.style.clipPath=`inset(0 ${covered}% 0 0)`;
        handle.style.left=offset;
        handle.style.top='0';
      }else{
        after.style.clipPath=`inset(0 0 ${covered}% 0)`;
        handle.style.top=offset;
        handle.style.left='0';
      }
    }
    function drag(event) {
      const bounds=element.getBoundingClientRect();
      const ratio=p.direction==='horizontal'?(event.clientX-bounds.left)/bounds.width:(event.clientY-bounds.top)/bounds.height;
      draw(clamp(ratio));
    }
    handle.addEventListener('pointerdown',event=>{handle.setPointerCapture(event.pointerId);drag(event);});
    handle.addEventListener('pointermove',event=>{if(handle.hasPointerCapture(event.pointerId))drag(event);});
    return {element,render:(_,t)=>draw(mix(p.startRatio,1,t))};
  }
};

const C050={
  schema:{fromText:string(),toText:string(),fromImage:string(),toImage:string(),direction:choice('left','right','up','down'),
    edgeAmplitude:number(1,20),seed:string(),shadow:number(0,40),paperColor:string(),...timing},
  defaults:{fromText:'CHAPTER 01',toText:'CHAPTER 02',fromImage:'',toImage:'',direction:'right',edgeAmplitude:7,seed:'paper-tear',shadow:18,paperColor:'#F5F5F5'},
  build(p) {
    const element=stage('C050','vdk-paper-tear');const to=scene(p.toText,p.toImage,'to');const from=scene(p.fromText,p.fromImage,'from');from.style.setProperty('--paper',p.paperColor);const edge=html('i','vdk-tear-edge');element.append(to,from,edge);
    const jagged=Array.from({length:9},(_,index)=>(randomAt(p.seed,index)-.5)*p.edgeAmplitude);
    return {element,render:(_,t)=>{
      const horizontal=p.direction==='left'||p.direction==='right';
      const reverse=p.direction==='left'||p.direction==='up';
      const boundary=mix(-p.edgeAmplitude,100+p.edgeAmplitude,reverse?1-t:t);
      const fold=[[boundary,0],...jagged.map((offset,i)=>[boundary+offset,(i+1)*10]),[boundary,100]];
      const fixed=reverse?0:100;
      const polygon=vertices=>'polygon('+vertices.map(([x,y])=>horizontal?`${x}% ${y}%`:`${y}% ${x}%`).join(',')+')';
      from.style.clipPath=polygon([[fixed,0],...fold,[fixed,100]]);
      edge.style.clipPath=polygon([...fold,...fold.slice().reverse().map(([x,y])=>[x+(reverse?-1:1)*1.3,y])]);
      edge.style.opacity=Math.sin(t*Math.PI);
      from.style.filter=`brightness(${1-p.shadow/200*Math.sin(t*Math.PI)})`;
      from.style.visibility=t>=1?'hidden':'visible';
    }};
  }
};

export const vol2={C021,C022,C023,C025,C026,C029,C030,C031,C032,C033,C034,C035,
  C036,C037,C038,C039,C040,C042,C043,C044,C046,C047,C049,C050};
