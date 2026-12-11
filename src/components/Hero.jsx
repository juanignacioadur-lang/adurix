import { Fragment, useEffect, useRef, useState } from 'react';
import { DEMO, TIME_ZONE } from '../content/site.js';
import { isCalm, useAutoplay, useClock, usePointerTilt } from '../lib/hooks.js';
import { withDot } from '../lib/typography.jsx';
import { Highlights } from './Highlights.jsx';
import { ArrowDown, Bag, Check, Swap } from './ui.jsx';

/** The logo as light behind fluted glass. Loads after the text, so it never delays it. */
function Glass({ anchor }) {
  const canvas = useRef(null);

  useEffect(() => {
    let stop = null;
    let cancelled = false;
    const start = async () => {
      const { mountGlass } = await import('../lib/glass.js');
      if (cancelled || !canvas.current || !anchor.current) return;
      stop = mountGlass(canvas.current, anchor.current, { calm: isCalm() });
    };
    const id = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 800 }) : setTimeout(start, 200);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) cancelIdleCallback(id);
      else clearTimeout(id);
      stop?.();
    };
  }, [anchor]);

  return <canvas ref={canvas} className="hero-glass" aria-hidden="true" />;
}

// What the shop owner sees at each second of the demo video (9.5 s).
const stage = (s) => ({ order: s > 8.2 || s < 5, pay: s > 1.6 && s < 8.2, panel: s > 4.6 && s < 8.6 });

function DemoPhone({ t, sceneRef }) {
  const video = useRef(null);
  const [on, setOn] = useState({ order: true, pay: true, panel: false });
  const { order, pay, panel } = t.hero.toasts;
  useAutoplay(video, DEMO.src);

  const onTimeUpdate = (e) => {
    const next = stage(e.currentTarget.currentTime);
    setOn((prev) => (prev.order === next.order && prev.pay === next.pay && prev.panel === next.panel ? prev : next));
  };

  return (
    <div className="hero-phone" ref={sceneRef}>
      <div className="p3d" role="img" aria-label={t.hero.demo}>
        {[8, 7, 6, 5, 4, 3, 2, 1].map((i) => (
          <i key={i} className="p3d-edge" style={{ '--i': i }} />
        ))}
        <i className="p3d-key" style={{ '--y': '21%', '--h': '7.5%' }} />
        <i className="p3d-key" style={{ '--y': '30.5%', '--h': '7.5%' }} />
        <div className="p3d-front">
          <div className="p3d-screen">
            <video ref={video} poster={DEMO.poster} muted loop playsInline preload="none" tabIndex={-1} onTimeUpdate={onTimeUpdate} />
          </div>
          <i className="p3d-glare" />
        </div>
      </div>

      <div aria-hidden="true">
        <div className="toast toast-order" data-on={on.order}>
          <span className="toast-tile bg-blue text-white">
            <Bag className="size-5" />
          </span>
          <span className="min-w-0">
            <b>{order.title}</b>
            <small>{order.text}</small>
          </span>
          <strong>{order.value}</strong>
        </div>
        <div className="toast toast-pay" data-on={on.pay}>
          <span className="toast-tile bg-ink text-[1.0625rem] font-bold tracking-[-0.04em] text-white">{pay.value}</span>
          <span className="min-w-0">
            <b>{pay.title}</b>
            <small>{pay.text}</small>
          </span>
        </div>
        <div className="toast toast-panel" data-on={on.panel}>
          <span className="toast-switch" />
          <span className="min-w-0">
            <b>{panel.title}</b>
            <small>{panel.text}</small>
          </span>
        </div>
      </div>
    </div>
  );
}

export function Hero({ t, lang }) {
  const hero = useRef(null);
  const scene = useRef(null);
  const time = useClock(TIME_ZONE);
  usePointerTilt(hero);

  return (
    <section id="top" ref={hero} className="hero on-dark">
      <Glass anchor={scene} />

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-chip fade-up" style={{ '--d': '60ms' }}>
            <span className="live-dot text-blue-bright" aria-hidden="true" />
            {t.hero.status}
            <span className="t-num text-white/70 max-sm:hidden">
              {t.hero.place} {time}
            </span>
          </p>

          <h1 key={lang} className="hero-title lines t-display text-nowrap!" style={{ '--em': t.hero.titleEm }}>
            {t.hero.title.map((line, i) => (
              <Fragment key={line}>
                <span className="rise" style={{ '--d': `${140 + i * 100}ms` }}>
                  <span>{withDot(line, 'text-blue-bright')}</span>
                </span>{' '}
              </Fragment>
            ))}
          </h1>

          <p className="hero-lede t-lede fade-up" style={{ '--d': '220ms' }}>
            {t.hero.lede}
          </p>

          <div className="hero-actions fade-up" style={{ '--d': '320ms' }}>
            <a href="#contact" className="btn btn-white">
              {t.hero.ctaPrimary}
              <Swap />
            </a>
            <a href="#work" className="btn btn-ghost">
              {t.hero.ctaSecondary}
              <ArrowDown className="size-4 max-sm:hidden" />
            </a>
          </div>

          <ul className="hero-checks fade-up" style={{ '--d': '420ms' }}>
            {t.hero.checks.map((item) => (
              <li key={item}>
                <Check className="size-4 flex-none text-blue-bright" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <Highlights t={t} />
        <DemoPhone t={t} sceneRef={scene} />
      </div>
    </section>
  );
}
