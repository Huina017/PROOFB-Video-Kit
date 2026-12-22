import {textLength} from './text-limits.js';
import {applyTheme, resolveTheme} from '../themes/index.js';
import {effects, progress, easings} from '../animations/index.js';
import {disposeTree,html} from './dom.js';
import {createIdScope} from './identity.js';

export function invalid(propertyPath, message, details={}) {
  return Object.assign(new TypeError(message), {code:'INVALID_INPUT',propertyPath,...details});
}

function validateValue(rule,value,path) {
  const details={actual:value,expected:{type:rule.type,min:rule.min,max:rule.max,minLength:rule.minLength,maxLength:rule.maxLength,integer:rule.integer,enum:rule.enum,required:rule.required}};
  if(value===undefined) {
    if(rule.required) throw invalid(path,'Required property',details);
    return;
  }
  const valid=rule.type==='array'?Array.isArray(value)
    :rule.type==='object'?value!==null&&typeof value==='object'&&!Array.isArray(value)
    :rule.type==='number'?Number.isFinite(value)
    :typeof value===rule.type;
  if(!valid) throw invalid(path,'Value does not match the schema',details);
  if(rule.enum&&!rule.enum.includes(value)) throw invalid(path,'Value does not match the schema',details);
  if(rule.min!==undefined&&value<rule.min||rule.max!==undefined&&value>rule.max||
    rule.integer&&!Number.isInteger(value)) throw invalid(path,'Value does not match the schema',details);
  if(rule.minLength!==undefined&&value.length<rule.minLength||
    rule.maxLength!==undefined&&value.length>rule.maxLength) throw invalid(path,'Value does not match the schema',details);
  if(rule.type==='array'&&rule.items) value.forEach((item,index)=>validateValue(rule.items,item,`${path}[${index}]`));
  if(rule.type==='object'&&rule.properties) {
    if(!rule.additionalProperties) for(const key of Object.keys(value)) {
      if(!rule.properties[key]) throw invalid(path+'.'+key,'Unknown property');
    }
    for(const [key,nested] of Object.entries(rule.properties)) validateValue(nested,value[key],path+'.'+key);
  }
  try { rule.check?.(value,path); } catch (error) {
    if(error?.code==='INVALID_INPUT') {
      error.actual ??= value;
      error.expected ??= details.expected;
    }
    throw error;
  }
}

export function validate(schema, props) {
  for(const key of Object.keys(props)) if(!schema[key]) throw invalid(key,'Unknown property');
  for(const [key,rule] of Object.entries(schema)) validateValue(rule,props[key],key);
}

const assetProperties=new Set([
  'src','image','icon','mediaSrc','fromImage','toImage','beforeImage','afterImage','frontImage','backImage',
  'leftPhoto','rightPhoto','nextLeftPhoto','nextRightPhoto','recordPhoto','instantPhoto'
]);

function resolveAssetPaths(value,root,key,seen=new WeakMap()) {
  if(typeof value==='string')return assetProperties.has(key)&&value.startsWith('/assets/')?root+value:value;
  if(!value||typeof value!=='object'||key==='children')return value;
  if(!Array.isArray(value)&&Object.getPrototypeOf(value)!==Object.prototype)return value;
  if(seen.has(value))return seen.get(value);
  const entries=Object.entries(value);
  const resolved=Array.isArray(value)?[]:{};
  seen.set(value,resolved);
  for(const [name,item] of entries){
    Object.defineProperty(resolved,name,{value:resolveAssetPaths(item,root,name,seen),enumerable:true,writable:true,configurable:true});
  }
  return resolved;
}

export function createInstance(definition, input = {}, composition) {
  const element = html('div',definition.transparentSurface?'vdk vdk-transparent-surface':'vdk');
  const scope=createIdScope(definition.id);
  let config = {props:{},animations:[], ...input};
  let cursor = 0;
  let request = null;
  let disposed = false;
  let state;

  function prepare(next) {
    const props = {...definition.defaults,...next.props};
    // Older C008 presets allowed vertical reveals. Keep their other settings intact.
    if (definition.id==='underline' && (props.direction==='up' || props.direction==='down')) {
      props.direction=definition.defaults.direction;
    }
    validate(definition.schema,props);
    const theme = resolveTheme(next.theme,definition.id);
    const viewport = next.viewport ?? {};
    for (const key of ['width','height']) {
      if (viewport[key] !== undefined && (!Number.isFinite(viewport[key]) || viewport[key] <= 0)) {
        throw invalid('viewport.'+key,'Expected a positive pixel size');
      }
    }
    if (!Array.isArray(next.animations)) throw invalid('animations','Expected an array');
    for (const [i, motion] of next.animations.entries()) {
      if (!['slide','fade','scale','zoom','rotation','maskReveal'].includes(motion?.type)) {
        throw invalid('animations.'+i,'Unsupported layer effect');
      }
      validate({durationMs:{type:'number',min:0},delayMs:{type:'number',min:0},holdDurationMs:{type:'number',min:0},
        repeat:{type:'number',min:0,integer:true},speed:{type:'number',min:.01},easing:{type:'string',enum:Object.keys(easings)},
        direction:{type:'string',enum:['left','right','up','down']},distance:{type:'number'},from:{type:'number'},
        to:{type:'number'},angleDeg:{type:'number'},origin:{type:'string'}},Object.fromEntries(Object.entries(motion).filter(([key])=>key!=='type')));
    }
    composition?.validate(props.children);
    const resolvedProps = next.assetRoot ? resolveAssetPaths(props,next.assetRoot) : props;
    const view = definition.build(resolvedProps,theme,{scope,viewport,spawnChild:composition?.spawnChild});
    const layers = next.animations.map(() => html('div','vdk-layer'));
    const root = layers[0] ?? view.element;
    layers.forEach((layer,i) => layer.append(layers[i+1] ?? view.element));
    return {view,layers,root,theme,props,viewport,animations:next.animations};
  }

  function release(frame) {
    if(!frame) return;
    frame.view.destroy?.();
    disposeTree(frame.root);
  }

  function paint(frame,time) {
    frame.view.render?.(time,progress(time,frame.props,frame.theme));
    frame.layers.forEach((layer,index) => {
      const motion = frame.animations[index];
      effects[motion.type](layer,progress(time,motion,frame.theme),motion);
    });
  }

  function install(next) {
    let prepared;
    try {
      prepared = prepare(next);
      paint(prepared,cursor);
      applyTheme(element,prepared.theme);
      for (const key of ['width','height']) element.style[key] = prepared.viewport[key] ? prepared.viewport[key]+'px' : '';
    } catch(error) {
      release(prepared);
      throw error;
    }
    const previous=state;
    element.replaceChildren(prepared.root);
    state=prepared;
    config=next;
    release(previous);
  }
  install(config);

  function renderAt(timeMs) {
    if (disposed) return;
    if (!Number.isFinite(timeMs)) throw invalid('timeMs','Expected finite milliseconds');
    cursor = Math.max(0,timeMs);
    paint(state,cursor);
  }
  function pause() {
    if (request !== null) cancelAnimationFrame(request);
    request = null;
  }
  return {
    element,renderAt,pause,
    async renderAtAsync(timeMs) {
      renderAt(timeMs);
      if (!disposed) await state.view.waitForFrame?.(cursor);
    },
    update(patch) {
      if (!disposed) install({...config,...patch,props:{...config.props,...patch.props}});
    },
    play() {
      if (disposed || request !== null) return;
      let previous = null;
      function tick(now) {
        if (previous !== null) renderAt(cursor+now-previous);
        previous = now;
        request = requestAnimationFrame(tick);
      }
      request = requestAnimationFrame(tick);
    },
    reset() { pause(); renderAt(0); },
    destroy() { pause(); disposed = true; release(state); element.replaceChildren(); element.remove(); state = null; }
  };
}
