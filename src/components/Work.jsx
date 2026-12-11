import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { PROJECTS, waLink } from '../content/site.js';
import { withDot } from '../lib/typography.jsx';
import { Browser, Phone } from './Devices.jsx';
import { ArrowUpRight, Check, Lines, Reveal, Swap } from './ui.jsx';

const loadSheet = () => import('./CaseSheet.jsx');
const CaseSheet = lazy(loadSheet);

/**
 * On wide screens the cards pin to the top and the next one slides over. Each card gets
 * --cover (0 to 1): how much of it is already hidden, so it can sink back a little.
 */
function useStack(ref) {
  useEffect(() => {
    const cards = [...ref.current.children];
    const wide = window.matchMedia('(min-width: 64rem) and (min-height: 38rem) and (prefers-reduced-motion: no-preference)');
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!wide.matches) return;
      const boxes = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        const next = boxes[i + 1];
        const hidden = next ? (boxes[i].bottom - next.top) / boxes[i].height : 0;
        card.style.setProperty('--cover', Math.min(1, Math.max(0, hidden)).toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onChange = () => {
      cards.forEach((card) => card.style.removeProperty('--cover'));
      onScroll();
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    wide.addEventListener('change', onChange);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      wide.removeEventListener('change', onChange);
    };
  }, [ref]);
}

/** Round badge that follows the mouse over the screenshots. */
function useFollower(ref) {
  useEffect(() => {
    const badge = ref.current;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const at = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    const tick = () => {
      at.x += (at.tx - at.x) * 0.2;
      at.y += (at.ty - at.y) * 0.2;
      badge.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      raf = Math.abs(at.tx - at.x) + Math.abs(at.ty - at.y) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      const over = e.target instanceof Element && e.target.closest('.case-stage') !== null;
      at.tx = e.clientX;
      at.ty = e.clientY;
      if (over && badge.dataset.on !== 'true') {
        at.x = at.tx;
        at.y = at.ty;
      }
      badge.dataset.on = over;
      if (over && !raf) raf = requestAnimationFrame(tick);
    };
    const hide = () => {
      badge.dataset.on = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', hide, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, [ref]);
}

function CaseCard({ c, index, t, onDetails }) {
  const project = PROJECTS[c.id];
  const w = t.work;
  // Scroll speed stays constant regardless of how tall each capture is.
  const scrollDur = `${Math.round(5 / project.scrollRatio)}s`;

  return (
    <article id={`case-${c.id}`} className="case" style={{ '--bg': project.stage, '--fg': project.stageInk, '--i': index }}>
      <div className="case-in">
        <div className="case-copy">
          <p className="flex items-center gap-3 text-[0.9375rem] font-medium">
            {c.sector}
            {project.isNew && <span className="rounded-full bg-blue px-3 py-1 text-[0.8125rem] font-semibold text-white">{w.newLabel}</span>}
          </p>
          <h3 className="t-display mt-3 text-[clamp(2.375rem,4.5vw,4.5rem)]">{c.name}</h3>
          <p className="case-kind">{c.kind}</p>
          <p className="case-summary">{c.summary}</p>
          <ul className="case-keys">
            {c.keys.map((item) => (
              <li key={item}>
                <Check className="size-4 flex-none" />
                {item}
              </li>
            ))}
          </ul>
          <div className="case-actions">
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn case-visit" aria-label={`${w.visit}: ${c.name} (${t.a11y.newTab})`}>
              {w.visit}
              <Swap />
            </a>
            <button type="button" className="btn btn-ghost" onClick={() => onDetails(c.id)} onPointerEnter={loadSheet} aria-haspopup="dialog">
              {w.details}
            </button>
          </div>
        </div>

        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="case-stage"
          style={{ '--scroll-dur': scrollDur }}
        >
          <Browser project={project} />
          <Phone shot={project.shots.phoneScroll} pan className="case-phone" style={{ '--pan': '52s', '--pan-delay': `${index * 0.6}s` }} />
        </a>
      </div>
    </article>
  );
}

function MoreWork({ t }) {
  const { more } = t.work;
  return (
    <div className="mt-[clamp(4rem,7vw,6.5rem)]">
      <h3 className="t-title text-[clamp(1.625rem,2.6vw,2.375rem)]">{more.title}</h3>
      <ul className="mt-6 border-b border-ink/15 lg:mt-8">
        {more.items.map((item, i) => (
          <Reveal as="li" key={item.name} delay={i * 70} className="border-t border-ink/15">
            <a
              href={waLink(t.contact.quick(item.name))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${more.ask}: ${item.name} (WhatsApp, ${t.a11y.newTab})`}
              className="group grid gap-x-8 gap-y-2 py-6 lg:grid-cols-12 lg:items-center lg:py-7"
            >
              <span className="lg:col-span-4">
                <span className="t-title block text-[1.5rem] transition-colors duration-300 group-hover:text-blue lg:text-[1.75rem]">{item.name}</span>
                <span className="mt-1 block text-[0.9375rem] text-mute">{item.kind}</span>
              </span>
              <span className="max-w-2xl leading-snug text-mute lg:col-span-6">{item.desc}</span>
              <span className="mt-2 flex items-center gap-3 text-[0.9375rem] font-semibold lg:col-span-2 lg:mt-0 lg:justify-end">
                {more.ask}
                <span className="grid size-11 flex-none place-items-center rounded-full border border-ink/20 transition-colors duration-300 group-hover:border-blue group-hover:bg-blue group-hover:text-white">
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
            </a>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export function Work({ t }) {
  const w = t.work;
  const stack = useRef(null);
  const badge = useRef(null);
  const [details, setDetails] = useState(null);
  useStack(stack);
  useFollower(badge);

  return (
    <section id="work" className="work">
      <div className="wrap">
        <header className="grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_23rem] lg:items-end">
          <Lines as="h2" lines={[w.title[0], withDot(w.title[1])]} className="t-display h-xl" />
          <Reveal as="p" delay={120} className="t-lede max-w-md text-mute lg:pb-3">
            {w.intro}
          </Reveal>
        </header>

        <div ref={stack} className="case-list">
          {w.cases.map((c, i) => (
            <CaseCard key={c.id} c={c} index={i} t={t} onDetails={setDetails} />
          ))}
        </div>

        <MoreWork t={t} />
      </div>

      <div ref={badge} className="follower" aria-hidden="true">
        <span>
          {w.cursor}
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      {details && (
        <Suspense fallback={null}>
          <CaseSheet c={w.cases.find((c) => c.id === details)} t={t} onClose={() => setDetails(null)} />
        </Suspense>
      )}
    </section>
  );
}
