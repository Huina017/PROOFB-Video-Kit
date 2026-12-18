let sequence=0;

function token(value) {
  const result=String(value??'item').replace(/[^a-zA-Z0-9_-]/g,'-');
  if(!result) throw new TypeError('Expected a non-empty local ID');
  return result;
}

export function createIdScope(prefix='vdk') {
  const id=token(prefix)+'-'+(++sequence).toString(36);
  return {
    id,
    idFor(localId) { return id+'-'+token(localId); },
    urlFor(localId) { return 'url(#'+this.idFor(localId)+')'; },
    mark(element,localId) {
      element.dataset.vdkTarget=token(localId);
      return element;
    },
    resolve(root,localId) {
      const target=token(localId);
      return [...root.querySelectorAll('[data-vdk-target]')].find(node=>node.dataset.vdkTarget===target)??null;
    }
  };
}
