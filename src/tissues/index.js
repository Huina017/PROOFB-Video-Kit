import {html,svg,picture,place} from '../core/dom.js';
import {cells,connection} from '../cells/index.js';
import {effects,progress} from '../animations/index.js';
import {string,number,choice,list,arrayOf,object,anchor,timing,color,accent,secondary} from '../core/schema.js';

const item = value => value && typeof value.label==='string' && Number.isFinite(value.value);
const card = value => value && typeof value.title==='string' && typeof value.text==='string' && (value.src===undefined||typeof value.src==='string');
const dataRow=object({label:string(true),value:{...number(),required:true},color:string()},{additionalProperties:true});
const eventRow=object({title:string(true),text:string(true),src:string()},{additionalProperties:true});
const chart = {data:{...list(item),items:dataRow},color:string(),accent:string(),unit:string(),source:string(),...timing};
const chartDefaults = {color,accent,unit:'',source:''};
function panel(p,className='') {
  const element=html('section','vdk-panel '+className);
  if(p.source) element.append(html('small','vdk-source',p.source));
  return element;
}
function range(data) {
  let low=0,high=0;
  for(const {value} of data) {low=Math.min(low,value);high=Math.max(high,value);}
  return value=>(value-low)/(high-low||1);
}

export const tissues = {
  barChart:{schema:{...chart,highlightIndex:{...number(0),integer:true}},defaults:chartDefaults,build(p) {
    const element=panel(p);
    const plot=html('div','vdk-bars');
    element.append(plot);
    const y=range(p.data);
    if(!p.data.length) plot.append(html('span','','—'));
    const baseline=html('i','vdk-baseline');
    baseline.style.top=(1-y(0))*100+'%';
    plot.append(baseline);
    const bars=p.data.map(({label,value},i)=>{
      const col=html('div','vdk-column');
      const bar=html('div','vdk-bar');
      bar.style.height=Math.abs(y(value)-y(0))*100+'%';
      bar.style.top=(1-Math.max(y(value),y(0)))*100+'%';
      bar.style.background=i===p.highlightIndex?p.accent:p.color;
      bar.title=value+p.unit;
      const caption=html('small','',label);
      const valueLabel=html('span','vdk-bar-value',value+p.unit);
      valueLabel.style.top=value<0?'100%':'auto';
      valueLabel.style.bottom=value<0?'auto':'100%';
      bar.append(valueLabel);
      col.append(bar,caption);
      plot.append(col);
      return {bar,value};
    });
    return {element,render:(_,t)=>bars.forEach(({bar,value},i)=>
      effects.barGrowth(bar,Math.max(0,Math.min(1,(t-i*.07)/Math.max(.2,1-(bars.length-1)*.07))),{origin:value<0?'top':'bottom'}))};
  }},
  lineChart:{schema:{...chart,strokeWidth:number(0,20)},defaults:{color,accent,unit:'',source:'',strokeWidth:4},build(p) {
    const element=panel({});
    const sourceChars=Array.from(p.source??'');
    const sourceLines=Array.from({length:Math.ceil(sourceChars.length/42)},(_,i)=>sourceChars.slice(i*42,(i+1)*42).join(''));
    const sourceGap=sourceLines.length ? 6+(sourceLines.length-1)*10 : 0;
    const plot=svg('svg',{viewBox:'0 0 320 '+(170+sourceGap),role:'img','aria-label':'Line chart'});
    plot.classList.add('vdk-plot');
    const y=range(p.data);
    plot.append(svg('path',{d:'M20 12 V145 H300 M20 '+(145-y(0)*120)+' H300',stroke:'currentColor',opacity:.35,fill:'none'}));
    const coords=p.data.map(({value},i)=>[p.data.length===1?160:24+i*272/(p.data.length-1),145-y(value)*120]);
    const path=svg('path',{d:coords.length?'M'+coords.join(' L'):'',stroke:p.color,'stroke-width':p.strokeWidth,fill:'none'});
    plot.append(path);
    const markers=coords.map(([x,cy],i)=>{
      const group=svg('g');
      const label=svg('text',{x,y:Math.max(12,cy-10),fill:'currentColor','font-size':8,'text-anchor':i===0?'start':i===coords.length-1?'end':'middle'});
      label.textContent=p.data[i].value+p.unit;
      group.append(svg('circle',{cx:x,cy,r:3,fill:p.accent}),label);
      const axisLabel=svg('text',{x,y:162+sourceGap,fill:'currentColor','font-size':7,'text-anchor':i===0?'start':i===coords.length-1?'end':'middle'});
      axisLabel.textContent=p.data[i].label;
      plot.append(axisLabel);
      plot.append(group);
      return group;
    });
    sourceLines.forEach((line,index)=>{
      const source=svg('text',{x:coords.at(-1)?.[0]??300,y:155+index*10,fill:'currentColor','font-size':7,'text-anchor':'end',opacity:.75});
      source.textContent=line;plot.append(source);
    });
    element.append(plot);
    return {element,render:(_,t)=>{
      effects.pathDrawing(path,t);
      markers.forEach((node,i)=>{node.style.opacity=t>0&&t>=i/Math.max(1,markers.length-1)?1:0;});
    }};
  }},
  donutChart:{schema:{data:{...list(v=>item(v)&&v.value>=0&&
      (v.color===undefined||typeof v.color==='string'&&/^#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(v.color))),items:dataRow},
      highlightIndex:{...number(0),integer:true},color:string(),track:string(),
      startAngleDeg:number(),direction:choice('left','right'),...timing},
    defaults:{highlightIndex:0,color,track:secondary,startAngleDeg:-90,direction:'right'},build(p) {
    const element=panel(p,'vdk-donut');
    const plot=svg('svg',{viewBox:'0 0 120 120','aria-hidden':'true'});
    const track=svg('circle',{cx:60,cy:60,r:46,fill:'none',stroke:p.track,'stroke-width':12,opacity:.3});
    const selected=p.highlightIndex<p.data.length?p.highlightIndex:0;
    const tone=i=>p.data[i]?.color??(i===selected?p.color:p.track);
    const ring=svg('circle',{cx:60,cy:60,r:46,fill:'none',stroke:tone(selected),'stroke-width':12});
    const arc=svg('g',{transform:'rotate('+p.startAngleDeg+' 60 60)'});
    ring.style.transformOrigin='60px 60px';
    arc.append(ring);
    plot.append(track,arc);
    const total=p.data.reduce((sum,row)=>sum+row.value,0);
    const ratio=total?p.data[selected].value/total:0;
    // Leave unassigned segments on the original translucent track.
    let offset=ratio;
    p.data.forEach((row,i)=>{
      if(i===selected||!total||!row.value) return;
      const share=row.value/total;
      if(row.color) {
        const segment=ring.cloneNode(false);
        segment.setAttribute('stroke',row.color);
        const angle=p.startAngleDeg+(p.direction==='left'?-360:360)*offset;
        const group=svg('g',{transform:'rotate('+angle+' 60 60)'});
        effects.circleFill(segment,1,{ratio:share,direction:p.direction});
        group.append(segment);
        plot.insertBefore(group,arc);
      }
      offset+=share;
    });
    const count=cells.number.build({from:0,to:ratio*100,precision:0,suffix:'%'});
    const visual=html('div','vdk-donut-visual');
    visual.append(plot,count.element);
    const legend=html('div','vdk-chart-legend');
    p.data.forEach((row,index)=>{const entry=html('span','',row.label+' · '+row.value);entry.style.borderColor=tone(index);legend.append(entry);});
    element.append(visual,legend);
    return {element,render:(ms,t)=>{
      effects.circleFill(ring,t,{ratio,direction:p.direction});
      count.render(ms,t);
      if(!total) count.element.textContent='—';
    }};
  }},
  pictogramChart:{schema:{total:{...number(0,400),integer:true,required:true},
      highlighted:{...number(0,400),integer:true,required:true},columns:{...number(1,30),integer:true},icon:string(),color:string(),...timing},
    defaults:{columns:8,icon:'◆',color},build(p) {
    const element=panel(p);
    const grid=html('div','vdk-pictograms');
    grid.style.gridTemplateColumns='repeat('+p.columns+',1fr)';
    const icons=Array.from({length:p.total},(_,i)=>{
      const icon=cells.icon.build({text:p.icon,color:i<p.highlighted?p.color:'currentColor'}).element;
      grid.append(icon);
      return icon;
    });
    element.append(grid);
    return {element,render:(_,t)=>icons.forEach((node,i)=>{
      node.style.opacity=i<Math.min(p.total,p.highlighted)&&t>i/Math.max(1,p.highlighted)?1:.2;
    })};
  }},
  comparisonCard:{schema:{items:arrayOf(object({src:{...string(true),minLength:1},alt:string()},{additionalProperties:true}),{required:true}),...timing},defaults:{},build(p) {
    const element=panel(p,'vdk-cards');
    const cards=p.items.map(row=>{
      const card=html('article','vdk-card');
      const image=picture(row.src,row.alt??'');
      card.append(image);
      element.append(card);
      return {card,image};
    });
    return {element,render:(_,t)=>cards.forEach(({card,image},i)=>{
      const local=Math.max(0,Math.min(1,(t-i*.1)/.8));
      effects.fade(card,local);
      effects.slide(card,local,{direction:'down',distance:16});
      effects.slide(image,1-local,{direction:'down',distance:13});
    })};
  }},
  timeline:{
    schema:{items:{...list(card),items:eventRow},direction:choice('vertical','horizontal'),startLabel:string(),endLabel:string(),railWidth:number(1,12),
      dotSize:number(4,30),connectorWidth:number(1,12),eventGap:number(4,56),...timing},
    defaults:{direction:'vertical',startLabel:'START',endLabel:'END',railWidth:2,dotSize:10,connectorWidth:2,eventGap:16},
    build(p,theme) {
      const element=panel(p,'vdk-timeline vdk-connected-timeline '+p.direction);
      const rail=html('div','vdk-rail');
      const rows=html('div','vdk-timeline-rows');
      element.append(rail,rows);
      if(p.items.length&&(p.startLabel||p.endLabel)){
        element.classList.add('vdk-timeline-with-endpoints');
        element.append(html('span','vdk-timeline-endpoint start',p.startLabel),
          html('span','vdk-timeline-endpoint end',p.endLabel));
      }
      for(const [name,value] of Object.entries({'rail-color':color,'rail-width':p.railWidth+'px',
        'dot-color':accent,'dot-size':p.dotSize+'px','link-color':color,
        'link-width':p.connectorWidth+'px','link-length':'44px','event-gap':p.eventGap+'px'})) {
        element.style.setProperty('--timeline-'+name,value);
      }
      const entries=p.items.map(row=>{
        const item=html('div','vdk-timeline-row');
        const dot=html('i','vdk-timeline-dot');
        const link=html('i','vdk-timeline-link');
        const entry=html('article','vdk-event');
        entry.append(cells.label.build({text:row.title}).element,html('p','',row.text));
        if(row.src) entry.append(picture(row.src,row.title));
        item.append(dot,link,entry);rows.append(item);
        return {dot,link,entry};
      });
      if(!entries.length) rail.hidden=true;
      const duration=p.durationMs??theme?.animationDuration??900;
      const railMs=220,dotMs=100,entryMs=180,connectorMs=220,pauseMs=100;
      const step=dotMs+connectorMs+entryMs+pauseMs;
      const sequence=railMs+entries.length*step-(entries.length?pauseMs:0);
      const span=duration>=sequence?1:duration/sequence;
      const clamp=value=>Math.max(0,Math.min(1,value));
      const ease=value=>1-(1-value)**2;
      return {element,render(ms){
        const elapsed=duration===0?sequence:progress(ms,{...p,durationMs:duration,easing:'linear'},theme)*duration;
        const time=span>0?elapsed/span:sequence;
        rail.style.scale=p.direction==='vertical'?'1 '+clamp(time/railMs):clamp(time/railMs)+' 1';
        entries.forEach(({dot,link,entry},index)=>{
          const local=time-railMs-index*step;
          dot.style.scale=ease(clamp(local/dotMs));
          const connected=clamp((local-dotMs)/connectorMs);
          link.style.scale=p.direction==='vertical'?connected+' 1':'1 '+connected;
          const reveal=ease(clamp((local-dotMs-connectorMs)/entryMs));
          entry.style.opacity=reveal;
          entry.style.translate=(reveal-1)*7+'px 0';
        });
      }};
    }
  },
  mapMarker:{schema:{src:string(true),alt:string(),point:anchor,text:string(true),icon:string(),...timing},
    defaults:{point:[.4,.63],alt:'',icon:''},build(p) {
    const element=html('section','vdk-stage');
    const mapImage=picture(p.src,p.alt,'fill');
    (mapImage.matches?.('img')?mapImage:mapImage.querySelector('img')).style.objectFit='contain';
    element.append(mapImage);
    const mark=place(html('span','vdk-map-marker'),p.point);
    const label=cells.label.build({text:p.text}).element;
    if(p.icon) label.prepend(cells.icon.build({text:p.icon}).element);
    const pin=cells.marker.build({color}).element;
    const stem=html('i','vdk-stem');
    mark.append(label,stem,pin);
    element.append(mark);
    return {element,render:(_,t)=>{
      effects.fade(pin,Math.min(1,t*4));
      effects.barGrowth(stem,Math.max(0,Math.min(1,(t-.15)*2)));
      effects.maskReveal(label,Math.max(0,Math.min(1,(t-.5)*2)));
    }};
  }},
  callout:{schema:{from:anchor,to:anchor,text:string(true),color:string(),route:choice('straight','curve','elbow'),...timing},
    defaults:{from:[.24,.68],to:[.65,.28],color,route:'elbow'},build(p) {
    const element=html('section','vdk-stage');
    const line=connection({...p,weight:3},true);
    const label=place(cells.label.build({text:p.text}).element,p.to);
    const mark=place(cells.marker.build({color:p.color}).element,p.from);
    mark.style.transform='translate(-50%, -50%)';
    element.append(line.element,mark,label);
    return {element,render:(ms,t)=>{
      line.render(ms,Math.min(1,t*1.6));
      effects.fade(label,Math.max(0,(t-.62)/.38));
    }};
  }},
  documentHighlight:{schema:{before:string(),text:string(true),after:string(),...cells.highlight.schema},
    defaults:{before:'',after:'',...cells.highlight.defaults},build(p) {
    const element=panel(p,'vdk-document');
    const paragraph=html('p');
    const mark=cells.highlight.build(p);
    paragraph.append(p.before,mark.element,p.after);
    element.append(paragraph);
    return {element,render:mark.render};
  }},
  magnifier:{schema:{src:string(true),point:anchor,position:anchor,scale:number(1,12),
      shape:choice('circle','square'),size:number(10,60),connectorColor:string(),connectorWidth:number(1,20),connector:{type:'boolean'},...timing},
    defaults:{point:[.4,.42],position:[.7,.64],scale:2.8,shape:'circle',size:36,connector:true,connectorColor:color,connectorWidth:5},build(p) {
    const element=html('section','vdk-stage');
    const baseImage=picture(p.src,'','fill');
    (baseImage.matches?.('img')?baseImage:baseImage.querySelector('img')).style.objectFit='contain';
    element.append(baseImage);
    const lens=place(html('div','vdk-lens'),p.position);
    lens.style.width=p.size+'%';
    lens.style.borderRadius=p.shape==='circle'?'50%':'var(--vdk-border-radius)';
    const zoom=picture(p.src,'','fill');
    (zoom.matches?.('img')?zoom:zoom.querySelector('img')).style.objectFit='contain';
    element.style.containerType='size';
    const width=p.scale*100;
    Object.assign(zoom.style,{position:'absolute',width:width+'cqw',height:width+'cqh',
      left:'calc(50% - '+p.point[0]*width+'cqw)',top:'calc(50% - '+p.point[1]*width+'cqh)'});
    lens.append(zoom);
    if(!p.connector) {
      element.append(lens);
      return {element,render:(_,t)=>{effects.zoom(lens,t,{from:.4});effects.fade(lens,t);}};
    }

    const [x,y]=p.point;
    const line=connection({from:p.point,to:p.position,color:p.connectorColor,weight:p.connectorWidth}).element;
    const path=line.querySelector('path');
    const target=place(html('span',''),p.point);
    Object.assign(target.style,{width:Math.max(5,p.connectorWidth*1.8)+'px',aspectRatio:'1',borderRadius:'50%',background:p.connectorColor,translate:'-50% -50%'});
    element.append(line,target,lens);
    return {element,render:(_,t)=>{
      // Use the already eased progress for both the line tip and the lens center.
      const travel=Math.max(0,(t-.12)/.88);
      const growth=Math.max(0,(travel-.12)/.88);
      const cx=x+(p.position[0]-x)*travel;
      const cy=y+(p.position[1]-y)*travel;
      path.setAttribute('d','M'+x*100+' '+y*100+' L'+cx*100+' '+cy*100);
      place(lens,[cx,cy]);
      effects.fade(target,Math.min(1,t/.12));
      effects.zoom(lens,growth,{from:0});
      effects.fade(lens,Math.min(1,growth*5));
    }};
  }}
};
