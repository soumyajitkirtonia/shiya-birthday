// Pre-warms browser HTTP cache for compressed 720px display JPEGs on startup
// without retaining permanent decoded bitmaps in JS memory, preventing mobile GPU eviction.
// Normalizes asset URLs against import.meta.env.BASE_URL so subpaths (e.g. /shiya-birthday/)
// resolve identically to localhost.
const warmedUrls = new Set();

export function getDisplayPhotoSrc(rawSrc) {
  if (!rawSrc) return '';
  const base = import.meta.env.BASE_URL || '/';
  if (rawSrc.startsWith(base) || /^(https?:|data:|blob:)/.test(rawSrc)) {
    return rawSrc;
  }
  return `${base}${rawSrc.replace(/^\/+/, '')}`;
}

export function preloadAndDecodePhotos(photos) {
  if (typeof window === 'undefined' || !Array.isArray(photos)) return Promise.resolve();

  const tasks = photos.map((photo) => {
    const resolvedSrc = getDisplayPhotoSrc(photo?.src);
    if (!resolvedSrc || warmedUrls.has(resolvedSrc)) return Promise.resolve();
    warmedUrls.add(resolvedSrc);

    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = resolvedSrc;
    });
  });

  return Promise.all(tasks);
}
