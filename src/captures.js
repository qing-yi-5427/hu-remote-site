// Folders group captures by release. Android uses pre-release test screens.
const captures = {
  screen: ['0.2.24', 'webp', 1680, 1080],
  original: ['0.2.24', 'webp', 1500, 975],
  virtual: ['0.2.24', 'webp', 1680, 1080],
  connect: ['0.2.24', 'webp', 1433, 915],
  'tablet-home': ['0.3.0', 'png', 2160, 1440],
  'tablet-input': ['0.3.0', 'png', 2160, 1440],
  'phone-home': ['0.3.0', 'png', 1080, 2400],
};

export function capture(image, root = '') {
  const [version, ext, width, height] = captures[image];
  return { image, width, height, src: `${root}screenshots/${version}/${image}.${ext}` };
}
