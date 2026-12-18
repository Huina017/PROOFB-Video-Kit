export function isSvgIcon(value) {
  return typeof value==='string' && (
    /^data:image\/svg\+xml(?:[;,])/i.test(value) ||
    /^\/(?!\/)[^?#]+\.svg(?:[?#].*)?$/i.test(value)
  );
}

const tintSuffix=/#vdk-icon-color=([0-9a-f]{6})$/i;

export function svgIconTint(value) {
  const match=tintSuffix.exec(value);
  return match ? '#'+match[1] : '';
}

export function svgIconSource(value) {
  return value.replace(tintSuffix,'');
}

export function withSvgIconTint(value,color) {
  const src=svgIconSource(value);
  return /^#[0-9a-f]{6}$/i.test(color) ? src+'#vdk-icon-color='+color.slice(1) : src;
}
