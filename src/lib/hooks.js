import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { playable } from './video.js';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** Visitors who asked for less motion, or who are saving data, get still images. */
export const isCalm = () =>
  typeof window === 'undefined' || window.matchMedia(REDUCED).matches || Boolean(navigator.connection?.saveData);

/** True once the element has entered the viewport (fires once unless `once` is false). */
export function useInView({ rootMargin = '0px 0px -10% 0px', threshold = 0.08, once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, threshold, once]);

  return [ref, inView];
}

/** Follows a media query. False on the server and during hydration. */
export function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True when the page has been scrolled past `threshold` px. */
export function useScrolled(threshold = 16) {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('scroll', notify, { passive: true });
      return () => window.removeEventListener('scroll', notify);
    },
    () => window.scrollY > threshold,
    () => false,
  );
}

/** Id of the section currently crossing the middle of the screen. */
export function useSpy(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(' ');

  useEffect(() => {
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        setActive(key.split(' ').find((id) => seen.get(id)) ?? null);
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const id of key.split(' ')) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [key]);

  return active;
}

const formatClock = (timeZone) =>
  new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }).format(new Date());

/** Live HH:MM clock for a time zone. Empty until the page is running in the browser. */
export function useClock(timeZone) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => setTime(formatClock(timeZone));
    const first = setTimeout(update, 0);
    const id = setInterval(update, 15000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [timeZone]);
  return time;
}

/** Loads a muted video the first time it comes on screen, and plays it only while it is there. */
export function useAutoplay(ref, src, { rootMargin = '10% 0px' } = {}) {
  useEffect(() => {
    const video = ref.current;
    if (!video || isCalm()) return undefined;
    // React doesn't write `muted` into the HTML, and browsers only autoplay muted video.
    video.muted = true;
    video.defaultMuted = true;
    let visible = false;
    let gone = false;
    const sync = () => {
      if (!visible || document.hidden) video.pause();
      else if (video.src) video.play().catch(() => {});
    };
    const load = async () => {
      const url = await playable(src);
      if (gone || video.src) return;
      video.src = url;
      sync();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !video.src) load();
        else sync();
      },
      { rootMargin, threshold: 0.15 },
    );
    io.observe(video);
    document.addEventListener('visibilitychange', sync);
    return () => {
      gone = true;
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [ref, src, rootMargin]);
}

/** Writes the eased pointer position over an element into --mx / --my (from -1 to 1). */
export function usePointerTilt(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || isCalm() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let raf = 0;
    const tick = () => {
      now.x += (target.x - now.x) * 0.075;
      now.y += (target.y - now.y) * 0.075;
      el.style.setProperty('--mx', now.x.toFixed(4));
      el.style.setProperty('--my', now.y.toFixed(4));
      const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.002;
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const aim = (x, y) => {
      target.x = x;
      target.y = y;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onLeave = () => aim(0, 0);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref]);
}

/**
 * Runs `update(el, progress)` while the element is on screen. Progress goes from 0, when its
 * top reaches `from` of the viewport height, to 1, when its bottom reaches `to`.
 */
export function useScrollProgress(ref, update, { from = 0.85, to = 0.6 } = {}) {
  const saved = useRef(update);
  useEffect(() => {
    saved.current = update;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    let visible = false;
    const measure = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * from;
      const distance = r.height + vh * (from - to);
      saved.current(el, Math.min(1, Math.max(0, (start - r.top) / Math.max(1, distance))));
    };
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(measure);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      measure();
    });
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, from, to]);
}

/** A number that glides to its new value. */
export function useGlide(value, ms = 700) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (from === value) return undefined;
    const start = performance.now();
    const length = isCalm() ? 0 : ms;
    let raf = requestAnimationFrame(function step(now) {
      const t = length ? Math.min(1, (now - start) / length) : 1;
      const eased = 1 - (1 - t) ** 4;
      current.current = t === 1 ? value : from + (value - from) * eased;
      setShown(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);

  return shown;
}

/** Locks the page scroll while `locked` is true. */
export function useScrollLock(locked = true) {
  useEffect(() => {
    if (!locked) return undefined;
    document.documentElement.classList.add('is-locked');
    return () => document.documentElement.classList.remove('is-locked');
  }, [locked]);
}
