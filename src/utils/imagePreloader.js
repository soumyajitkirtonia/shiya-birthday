// Pre-warms browser HTTP cache for compressed 720px display JPEGs on startup
// without retaining permanent decoded bitmaps in JS memory, preventing mobile GPU eviction.
const warmedUrls = new Set();

export function getDisplayPhotoSrc(rawSrc) {
  return rawSrc || '';
}

export function preloadAndDecodePhotos(photos) {
  if (typeof window === 'undefined' || !Array.isArray(photos)) return Promise.resolve();

  const tasks = photos.map((photo) => {
    const rawSrc = photo?.src;
    if (!rawSrc || warmedUrls.has(rawSrc)) return Promise.resolve();
    warmedUrls.add(rawSrc);

    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = rawSrc;
    });
  });

  return Promise.all(tasks);
}
