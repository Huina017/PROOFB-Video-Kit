import {invalid} from './instance.js';
import {easings} from '../animations/index.js';
export const string = (required=false) => ({type:'string',required});
export const number = (min,max) => ({type:'number',min,max});
export const choice = (...values) => ({type:'string',enum:values});
export const object = (properties,options={}) => ({type:'object',properties,
  required:options.required??false,additionalProperties:options.additionalProperties??false});
export const arrayOf = (items,options={}) => ({type:'array',items,
  required:options.required??false,minLength:options.minLength,maxLength:options.maxLength});
export const list = (check,required=true) => ({type:'array',required,check(value,key) {
  value.forEach((item,index) => {
    if (!check(item)) throw invalid(key+'.'+index,'Invalid item');
  });
}});
export const point = value => Array.isArray(value) && value.length===2 && value.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
export const anchor = {type:'array',check(value,key) {
  if (!point(value)) throw invalid(key,'Expected two normalized coordinates');
}};
export const direction = choice('left','right','up','down');
export const timing = {durationMs:number(0),delayMs:number(0),holdDurationMs:number(0),
  repeat:{...number(0),integer:true},speed:number(.01),easing:choice(...Object.keys(easings))};
export const color = 'var(--vdk-primary)';
export const accent = 'var(--vdk-accent)';
export const secondary = 'var(--vdk-secondary)';
