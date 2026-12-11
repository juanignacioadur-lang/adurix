import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HIGHLIGHTS, INSTAGRAM_HANDLE, INSTAGRAM_URL, PROJECTS, waLink } from '../content/site.js';
import { useScrollLock } from '../lib/hooks.js';
import { usePlayable } from '../lib/video.js';
import '../styles/stories.css';
import { Cover } from './Highlights.jsx';
import { ArrowDown, ArrowLeft, ArrowRight, Close, PauseIcon, PlayIcon, Swap, WhatsAppIcon } from './ui.jsx';

const IMAGE_MS = 6500;
const HOLD_MS = 200;
const still = (slide) => (slide.kind === 'video' ? slide.poster : slide.src);

/**
 * Full-screen viewer for the Instagram highlights. Tap the sides to move, hold to pause and
 * see the piece clean, swipe to change highlight, swipe down or go back to close.
 */
export default function StoryViewer({ t, start, onSeen, onClose }) {
  const h = t.highlights;
  const [pos, setPos] = useState({ group: start, slide: 0 });
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const [readyKey, setReadyKey] = useState('');
  useScrollLock();

  const dialog = useRef(null);
  const bar = useRef(null);
  const video = useRef(null);
  const press = useRef(null);
  const clock = useRef({ elapsed: 0, length: IMAGE_MS });
  const afterClose = useRef(null);

  const group = HIGHLIGHTS[pos.group];
  const slide = group.slides[pos.slide];
  const key = `${pos.group}-${pos.slide}`;
  const ready = readyKey === key;
  const stopped = held || paused;
  const videoSrc = usePlayable(slide.kind === 'video' ? slide.src : null);
  const name = h.names[group.id];
  const before = HIGHLIGHTS[pos.group - 1];
  const after = HIGHLIGHTS[pos.group + 1];

  /* ---------------------------- opening + closing ---------------------------- */
  const finish = useCallback(() => {
    const then = afterClose.current;
    if (dialog.current?.open) dialog.current.close();
    onClose();
    if (then) setTimeout(then, 60);
  }, [onClose]);

  // Goes through the history so the phone's back button closes the viewer too.
  const close = useCallback(
    (then = null) => {
      afterClose.current = then;
      if (window.history.state?.adurixStory) window.history.back();
      else finish();
    },
    [finish],
  );

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.focus();
    if (!window.history.state?.adurixStory) window.history.pushState({ ...window.history.state, adurixStory: true }, '');
  }, []);

  useEffect(() => {
    window.addEventListener('popstate', finish);
    return () => window.removeEventListener('popstate', finish);
  }, [finish]);

  /* -------------------------------- navigation -------------------------------- */
  const go = useCallback((groupIndex, slideIndex) => {
    clock.current = { elapsed: 0, length: IMAGE_MS };
    setPaused(false);
    setPos({ group: groupIndex, slide: slideIndex });
  }, []);

  const next = useCallback(() => {
    if (pos.slide < HIGHLIGHTS[pos.group].slides.length - 1) go(pos.group, pos.slide + 1);
    else if (pos.group < HIGHLIGHTS.length - 1) go(pos.group + 1, 0);
    else close();
  }, [pos, go, close]);

  const prev = useCallback(() => {
    if (pos.slide > 0) go(pos.group, pos.slide - 1);
    else if (pos.group > 0) go(pos.group - 1, 0);
    else go(pos.group, 0);
  }, [pos, go]);

  const jumpGroup = (step) => {
    const target = pos.group + step;
    if (target < 0) return;
    if (target >= HIGHLIGHTS.length) close();
    else go(target, 0);
  };

  const advance = useRef(next);
  useLayoutEffect(() => {
    advance.current = next;
  });

  useEffect(() => onSeen(group.id), [group.id, onSeen]);

  /* --------------------------------- progress --------------------------------- */
  useEffect(() => {
    if (!ready || stopped) return undefined;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const c = clock.current;
      c.elapsed += Math.min(100, now - last);
      last = now;
      const p = Math.min(1, c.elapsed / c.length);
      bar.current?.style.setProperty('--p', p.toFixed(4));
      if (p >= 1) advance.current();
      else raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [ready, stopped, key]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (stopped) el.pause();
    else if (videoSrc) el.play().catch(() => {});
  }, [stopped, key, videoSrc]);

  // Fetch the following piece ahead of time.
  useEffect(() => {
    const upcoming = group.slides[pos.slide + 1] ?? after?.slides[0];
    if (upcoming) new Image().src = still(upcoming);
  }, [group, pos.slide, after]);

  /* --------------------------------- gestures --------------------------------- */
  const onPointerDown = (e) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    press.current = { x: e.clientX, y: e.clientY, at: performance.now(), hold: setTimeout(() => setHeld(true), HOLD_MS) };
  };
  const release = () => {
    const start = press.current;
    press.current = null;
    if (start) clearTimeout(start.hold);
    setHeld(false);
    return start;
  };
  const onPointerUp = (e) => {
    const from = release();
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (dy > 70 && dy > Math.abs(dx)) close();
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) jumpGroup(dx < 0 ? 1 : -1);
    else if (performance.now() - from.at < HOLD_MS + 40) {
      const box = e.currentTarget.getBoundingClientRect();
      if (e.clientX - box.left < box.width * 0.32) prev();
      else next();
    }
  };
  useEffect(() => () => clearTimeout(press.current?.hold), []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === ' ' && e.target === dialog.current) setPaused((p) => !p);
    else return;
    e.preventDefault();
  };

  /* ------------------------------- call to action ------------------------------ */
  const cta = slide.cta;
  const topic = cta.kind === 'service' ? t.services.items[cta.index].title : (cta.topic ?? t.contact.general);
  const href = cta.kind === 'site' ? PROJECTS[cta.id].url : waLink(t.contact.quick(topic));
  const jump = () => close(() => document.getElementById(cta.id)?.scrollIntoView());

  const peek = (item, step) =>
    item && (
      <button type="button" className="sv-peek" data-side={step < 0 ? 'prev' : 'next'} onMouseDown={(e) => e.preventDefault()} onClick={() => jumpGroup(step)} tabIndex={-1} aria-hidden="true">
        <img src={still(item.slides[0])} alt="" draggable="false" />
        <span>
          <Cover item={item} />
          {h.names[item.id]}
        </span>
      </button>
    );

  const markReady = () => setReadyKey(key);

  return (
    <dialog
      ref={dialog}
      className="sv on-dark"
      data-held={held}
      aria-label={name}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      {peek(before, -1)}
      {peek(after, 1)}

      <div className="sv-stage">
        <header className="sv-head">
          <div className="sv-bars" aria-hidden="true">
            {group.slides.map((s, i) => (
              <span key={`${group.id}-${i}-${i === pos.slide}`} ref={i === pos.slide ? bar : undefined} data-done={i < pos.slide}>
                <i />
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="sv-who">
              <span className="sv-avatar">
                <Cover item={group} />
              </span>
              <span className="min-w-0">
                <b>{name}</b>
                <small>@{INSTAGRAM_HANDLE}</small>
              </span>
            </a>
            <button type="button" className="hdr-icon" onClick={() => setPaused((p) => !p)} aria-label={paused ? h.viewer.play : h.viewer.pause}>
              {paused ? <PlayIcon className="size-5" /> : <PauseIcon className="size-5" />}
            </button>
            <button type="button" className="hdr-icon" onClick={() => close()} aria-label={t.a11y.close}>
              <Close className="size-5" />
            </button>
          </div>
        </header>

        <div className="sv-view">
          <div
            className="sv-frame"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={release}
            onContextMenu={(e) => e.preventDefault()}
          >
            {slide.kind === 'video' ? (
              <video
                key={key}
                ref={video}
                src={videoSrc}
                poster={slide.poster}
                muted
                autoPlay
                playsInline
                loop
                preload="auto"
                onLoadedMetadata={(e) => {
                  clock.current.length = (e.currentTarget.duration || IMAGE_MS / 1000) * 1000;
                }}
                onCanPlay={markReady}
                onError={markReady}
              />
            ) : (
              <img key={key} src={slide.src} alt={`${name} ${pos.slide + 1}`} width="1080" height="1920" draggable="false" onLoad={markReady} onError={markReady} />
            )}
            {!ready && <i className="sv-wait" aria-hidden="true" />}
          </div>
        </div>

        <footer className="sv-foot">
          {cta.kind === 'jump' ? (
            <button type="button" className="btn btn-white" onClick={jump}>
              {h.cta[cta.id]}
              <ArrowDown className="size-4" />
            </button>
          ) : (
            <a className="btn btn-white" href={href} target="_blank" rel="noopener noreferrer">
              {cta.kind !== 'site' && <WhatsAppIcon className="size-5" />}
              {h.cta[cta.kind]}
              <Swap />
            </a>
          )}
        </footer>
      </div>

      <button type="button" className="sv-arrow" data-side="prev" onClick={prev} aria-label={h.viewer.prev}>
        <ArrowLeft className="size-5" />
      </button>
      <button type="button" className="sv-arrow" data-side="next" onClick={next} aria-label={h.viewer.next}>
        <ArrowRight className="size-5" />
      </button>
    </dialog>
  );
}
