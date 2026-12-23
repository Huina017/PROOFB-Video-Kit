import {html} from '../core/dom.js';
import {string,number,arrayOf,object,timing} from '../core/schema.js';

const keyword=object({text:{...string(true),maxLength:80},color:string()});
const defaults={text:'자막을 입력하세요',keywords:[],startMs:0,endMs:3000,format:'long',fontSize:48,maxWidth:.82,
  backgroundColor:'#101114',backgroundOpacity:.78,textColor:'#fff',highlightColor:'#ffd166',durationMs:3000};

function chunks(text,maxChars){
  const source=String(text).trim(),lines=[];let line='';
  const words=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ko',{granularity:'word'}).segment(source)].map(part=>part.segment):source.split(/(\s+)/).filter(Boolean);
  for(let word of words){
    if(!word.trim())continue;
    if([...word].length>maxChars){
      let part='';
      for(const glyph of Array.from(word)){
        if([...part].length>=maxChars){lines.push((line+part).trim());line='';part='';}
        part+=glyph;
        if(/[.!?。！？,，]$/u.test(glyph)&&[...part].length>maxChars*.55){lines.push((line+part).trim());line='';part='';}
      }
      line+=part;continue;
    }
    const next=(line?line+' ':'')+word;
    if([...next].length<=maxChars){line=next;continue;}
    if(line)lines.push(line);line=word;
  }
  if(line)lines.push(line);
  const pages=[];for(let i=0;i<lines.length;i+=2)pages.push(lines.slice(i,i+2).join('\n'));
  return pages.length?pages:[''];
}

function paintKeywords(target,text,keywords,highlight){
  const terms=[...keywords].filter(item=>item.text).sort((a,b)=>b.text.length-a.text.length);
  if(!terms.length){target.textContent=text;return;}
  const escaped=terms.map(item=>item.text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  const pattern=new RegExp('('+escaped+')','giu');let cursor=0;
  for(const match of text.matchAll(pattern)){
    target.append(document.createTextNode(text.slice(cursor,match.index)));
    const span=html('span','vdk-subtitle-keyword',match[0]);
    span.style.color=terms.find(item=>item.text.toLocaleLowerCase()===match[0].toLocaleLowerCase())?.color||highlight;
    target.append(span);cursor=match.index+match[0].length;
  }
  target.append(document.createTextNode(text.slice(cursor)));
}

export const subtitle={
  schema:{text:{...string(true),maxLength:2000},keywords:arrayOf(keyword,{maxLength:32}),startMs:number(0),endMs:number(0),
    format:{type:'string',enum:['long','short']},fontSize:number(20,96),maxWidth:number(.4,.94),backgroundColor:string(),
    backgroundOpacity:number(0,1),textColor:string(),highlightColor:string(),durationMs:number(0),...timing},
  defaults,
  build(p){
    if(p.endMs<p.startMs)throw new TypeError('endMs must be greater than or equal to startMs');
    const frameWidth=p.format==='short'?1080:1920;
    const glyphWidth=/[\uAC00-\uD7AF]/u.test(p.text)?1:.56;
    const pages=chunks(p.text,Math.max(8,Math.floor(frameWidth*p.maxWidth/(p.fontSize*glyphWidth))));
    const element=html('div','vdk-subtitle');
    const text=html('span','vdk-subtitle-text');element.append(text);
    element.style.setProperty('--vdk-subtitle-size',p.fontSize+'px');
    element.style.setProperty('--vdk-subtitle-width',p.maxWidth*100+'%');
    element.style.setProperty('--vdk-subtitle-bg',p.backgroundColor);
    element.style.setProperty('--vdk-subtitle-opacity',String(p.backgroundOpacity));
    element.style.setProperty('--vdk-subtitle-color',p.textColor);
    return {element,render:time=>{
      if(time<p.startMs||time>p.endMs){element.style.visibility='hidden';return;}
      const elapsed=time-p.startMs;
      const index=p.endMs===p.startMs?0:Math.min(pages.length-1,Math.floor(elapsed/Math.max(1,(p.endMs-p.startMs)/pages.length)));
      text.replaceChildren();paintKeywords(text,pages[index],p.keywords,p.highlightColor);element.style.visibility='visible';
    }};
  }
};
