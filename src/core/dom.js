export function html(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = String(value);
  return element;
}

export function svg(tag, attributes = {}) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

export function place(element, point) {
  Object.assign(element.style, {position:'absolute', left:point[0]*100+'%', top:point[1]*100+'%'});
  return element;
}

const dispose=Symbol('vdk.dispose');

export function disposeTree(root) {
  if(!root) return;
  for(const node of [root,...root.querySelectorAll?.('*')??[]]) node[dispose]?.();
}

export function picture(src, alt = '', fit = 'cover') {
  const frame = html('div', 'vdk-image');
  frame.setAttribute('role','img');
  frame.setAttribute('aria-label',alt);
  frame.dataset.assetState=src?'loading':'idle';
  const image = html('img');
  image.alt = '';
  image.style.objectFit = fit;
  let settle;
  frame.ready=new Promise(resolve=>{settle=resolve;});
  const loaded=()=>{
    frame.dataset.assetState='ready';
    settle(frame);
  };
  const failed=()=>{
    image.hidden = true;
    frame.dataset.assetState='error';
    frame.dataset.diagnostic = 'asset-load-failed';
    frame.textContent = alt || 'Image unavailable';
    settle(frame);
  };
  image.addEventListener('load',loaded,{once:true});
  image.addEventListener('error',failed,{once:true});
  frame[dispose]=()=>{
    image.removeEventListener('load',loaded);
    image.removeEventListener('error',failed);
    image.removeAttribute('src');
    settle(frame);
  };
  if (src) {
    image.src = src;
    frame.append(image);
  } else settle(frame);
  return frame;
}
