export const monochrome = {
  black:'#000000', white:'#FFFFFF', backgroundDark:'#111111', backgroundLight:'#F5F5F5',
  surfaceDark:'#1C1C1C', surfaceLight:'#E8E8E8', textPrimaryDark:'#111111', textPrimaryLight:'#FFFFFF',
  gray100:'#F5F5F5',gray200:'#E5E5E5',gray300:'#D4D4D4',gray400:'#A3A3A3',gray500:'#737373',
  gray600:'#525252',gray700:'#404040',gray800:'#262626',gray900:'#171717',
  space1:'4px',space2:'8px',space3:'12px',space4:'16px',space6:'24px',space8:'32px',
  space12:'48px',space16:'64px',space24:'96px',
  weightRegular:400,weightMedium:500,weightSemibold:600,weightBold:700,
  strokeWidth:'2px',fontSizeLabel:'.55em',fontSizeBody:'.8em',fontSizeTitle:'1.6em'
};
const base = {
  ...monochrome,
  primary: '#D4D4D4', secondary: '#737373', accent: '#FFFFFF',
  background: '#111111', text: '#FFFFFF', fontFamily: '"Arial", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif',
  fontSize: 'clamp(14px, 3cqw, 36px)', fontWeight: 500, letterSpacing: '-.025em',
  lineHeight: 1.3, borderRadius: '2px', borderStyle: 'solid',
  shadow: 'none', spacing: 'clamp(12px, 2.5cqw, 32px)',
  texture: 'none', animationDuration: 900, animationEasing: 'easeOut'
};

export const themes = {
  modern: base,
  editorial: {...base, primary:'#404040', secondary:'#A3A3A3', accent:'#111111',
    background:'#F5F5F5', text:'#111111', fontFamily:'Georgia, serif'},
  minimal: {...base, primary:'#404040', secondary:'#A3A3A3', accent:'#000000',
    background:'#F5F5F5', text:'#111111', borderRadius:'0px'},
  educational: {...base, primary:'#D4D4D4', secondary:'#737373', accent:'#FFFFFF',
    background:'#171717', text:'#FFFFFF',lineHeight:1.4}
};

export function resolveTheme(input = 'modern', id) {
  const spec = typeof input === 'string' ? {preset:input} : input;
  const preset = themes[spec.preset ?? 'modern'];
  if (!preset) throw new RangeError('Unknown theme preset');
  return {...base, ...preset, ...spec.components?.[id], ...spec.tokens};
}

export function applyTheme(element, tokens) {
  const image = tokens.backgroundImage;
  if (image && /^(?:data:image\/|blob:|https?:\/\/|\/)/.test(image)) {
    element.style.setProperty('--vdk-background-image', 'url('+JSON.stringify(image)+')');
  } else {
    element.style.removeProperty('--vdk-background-image');
  }
  for (const [key, value] of Object.entries(tokens)) {
    if (key === 'backgroundImage') continue;
    element.style.setProperty('--vdk-' + key.replace(/[A-Z]/g, char => '-' + char.toLowerCase()), value);
  }
}
