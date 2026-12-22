import {readFile,writeFile} from 'node:fs/promises';
import {definitions} from '../src/index.js';

const catalog=JSON.parse(await readFile(new URL('../src/registry/catalog.json',import.meta.url)));
if(catalog.length!==64 || new Set(catalog.map(item=>item.id)).size!==64)throw Error('Expected 64 distinct gallery entries');
const localAssets=value=>{
  if(typeof value==='string')return value.startsWith('/design-kit/assets/')?value.slice('/design-kit'.length):value;
  if(Array.isArray(value))return value.map(localAssets);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,entry])=>[key,localAssets(entry)]));
  return value;
};
const entries=catalog.map((item,index)=>{
  const definition=definitions[item.executionId];
  if(!definition)throw Error('Missing runtime entry: '+item.executionId);
  return {displayNumber:index+1,id:item.id,name:item.name,category:item.category,description:item.description,
    executionId:item.executionId,previewDurationMs:item.previewDurationMs,example:item.example,publicExample:localAssets(item.example),
    inputProperties:definition.schema,requiredProperties:Object.entries(definition.schema).filter(([,rule])=>rule.required).map(([name])=>name),
    defaultValues:definition.defaults};
});
const serialized=JSON.stringify(entries,null,2)+'\n';
const target=new URL('../src/registry/api.json',import.meta.url);
if(process.argv.includes('--check')){
  const current=await readFile(target,'utf8');
  if(current.replace(/\r\n/g,'\n')!==serialized)throw Error('API registry is stale');
}else await writeFile(target,serialized);
