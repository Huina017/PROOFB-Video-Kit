const fieldLimits = {
  unit:10,prefix:10,suffix:10,centerText:18,parts:14,rings:24,groups:24,
  headers:24,rows:40,operators:4,steps:32,label:32,item:32,beforeLabel:24,afterLabel:24,
  name:32,role:48,title:56,source:90,attribution:48,alt:120,
  before:200,after:200,fromText:60,toText:60,text:160,description:240,quote:260,content:300
};
const componentLimits = {
  textReveal:{text:180},underline:{text:64},mapMarker:{text:40},callout:{text:48},icon:{text:12},label:{text:40},
  C021:{text:120},C023:{text:100},C031:{text:24},C039:{text:72},
  C044:{text:120}
};
const segmenter = new Intl.Segmenter();
export const textSegments = value => segmenter.segment(value);
export const textLength = value => Array.from(textSegments(value)).length;
export const textLimit = (id,key) => componentLimits[id]?.[key] ?? (Object.hasOwn(fieldLimits,key)?fieldLimits[key]:undefined);
export function withTextLimits(schema,id) {
  const field = (rule,key) => {
    if(rule.type==='string'&&!rule.enum&&rule.maxLength===undefined){
      const maxLength=textLimit(id,key);
      if(maxLength!==undefined)return {...rule,maxLength};
    }
    if(rule.properties)return {...rule,properties:withTextLimits(rule.properties,id)};
    if(rule.items)return {...rule,items:field(rule.items,key)};
    return rule;
  };
  return Object.fromEntries(Object.entries(schema).map(([key,rule])=>[key,field(rule,key)]));
}
