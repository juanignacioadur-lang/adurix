import { useEffect, useState } from 'react';

/*
 * Safari (that is, every browser on an iPhone) only plays video from servers that answer
 * partial requests, and Cloudflare Pages doesn't. There, the file is downloaded first and
 * played from memory. Everywhere else it streams straight from its address.
 */
const isWebKit = typeof navigator !== 'undefined' && /^Apple/.test(navigator.vendor ?? '');
const files = new Map();

const download = (url) =>
  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.blob();
    })
    .then((blob) => URL.createObjectURL(new Blob([blob], { type: 'video/mp4' })))
    .catch(() => {
      files.delete(url);
      return url;
    });

/** Address of a video that this browser is able to play. */
export function playable(url) {
  if (!isWebKit) return Promise.resolve(url);
  if (!files.has(url)) files.set(url, download(url));
  return files.get(url);
}

/** Same as `playable`, for rendering: undefined until the video is ready to play. */
export function usePlayable(url) {
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (!url) return undefined;
    let current = true;
    playable(url).then((src) => {
      if (current) setFile({ url, src });
    });
    return () => {
      current = false;
    };
  }, [url]);

  return file?.url === url ? file?.src : undefined;
}
