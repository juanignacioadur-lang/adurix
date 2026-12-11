import { useEffect, useState } from 'react';
import { waLink } from '../content/site.js';
import { WhatsAppIcon } from './ui.jsx';

/**
 * WhatsApp shortcut that follows the visitor through the middle of the page: hidden over the
 * hero, the interactive demo, Instagram and contact + footer, which have their own buttons in reach.
 */
export function FloatingCta({ t }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const targets = ['#top', '.bench', '.ig-copy', '#contact', 'footer'].map((s) => document.querySelector(s)).filter(Boolean);
    const visible = new Map(targets.map((el) => [el, true]));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting);
      setShow(![...visible.values()].some(Boolean));
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <a
      href={waLink(t.contact.quick(t.contact.general))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t.float} (${t.a11y.newTab})`}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      className={`floating-cta fixed bottom-[max(1.125rem,env(safe-area-inset-bottom))] right-[max(1.125rem,env(safe-area-inset-right))] z-30 flex h-[3.75rem] items-center rounded-full bg-blue text-white shadow-[0_0.75rem_2rem_-0.5rem_rgb(32_48_232/0.7),0_0_0_1.5px_rgb(255_255_255/0.22)] ${
        show ? 'is-shown' : ''
      }`}
    >
      <span className="floating-cta-label overflow-hidden whitespace-nowrap text-[0.9375rem] font-semibold max-lg:hidden">{t.float}</span>
      <span className="grid size-[3.75rem] flex-none place-items-center">
        <WhatsAppIcon className="size-7" />
      </span>
    </a>
  );
}
