/** Cloudinary delivery transformations: f_auto,q_auto,w_<n>. Non-Cloudinary URLs pass through. */
export function cl(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

export function srcSet(url, widths = [360, 540, 720, 1080]) {
  if (!url || !url.includes('res.cloudinary.com')) return undefined;
  return widths.map((w) => `${cl(url, w)} ${w}w`).join(', ');
}
