import { useEffect, useState } from 'react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, LANGS, TIME_ZONE, waLink } from '../content/site.js';
import { useClock, useScrollLock, useScrolled, useSpy } from '../lib/hooks.js';
import { Logo } from './Logo.jsx';
import { InstagramIcon, Swap, WhatsAppIcon } from './ui.jsx';

const SECTIONS = ['work', 'orders', 'services', 'studio', 'faq'];

function LangSwitch({ lang, setLang, label }) {
  return (
    <div role="group" aria-label={label} className="hdr-lang">
      {LANGS.map((code) => (
        <button key={code} type="button" onClick={() => setLang(code)} aria-pressed={lang === code} lang={code}>
          {code}
        </button>
      ))}
    </div>
  );
}

export function Header({ t, lang, setLang }) {
  const scrolled = useScrolled(24);
  const active = useSpy(SECTIONS);
  const time = useClock(TIME_ZONE);
  const [open, setOpen] = useState(false);
  useScrollLock(open);

  // Mobile menu: close with Escape or when the layout turns desktop.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const desktop = window.matchMedia('(min-width: 64rem)');
    const onChange = () => desktop.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onChange);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-ink"
      >
        {t.a11y.skip}
      </a>

      <header className={`hdr on-dark ${scrolled && !open ? 'is-solid' : ''}`}>
        <div className="hdr-bar">
          <a href="#top" aria-label={t.a11y.home} onClick={close} className="-m-2 p-2">
            <Logo className="h-[1.375rem] w-auto lg:h-6" />
          </a>

          <nav aria-label={t.nav.menu} className="hdr-nav">
            {SECTIONS.map((id) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                {t.nav[id]}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1 lg:gap-2">
            <LangSwitch lang={lang} setLang={setLang} label={t.a11y.lang} />
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.a11y.instagram} (${t.a11y.newTab})`}
              className="hdr-icon"
            >
              <InstagramIcon className="size-[1.3125rem]" />
            </a>
            <a href="#contact" className="btn btn-sm btn-white ml-1 max-lg:hidden">
              {t.nav.cta}
              <Swap />
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.close : t.nav.menu}
              className="hdr-burger lg:hidden"
            >
              <i />
              <i />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" inert={!open} className={`menu on-dark lg:hidden ${open ? 'is-open' : ''}`}>
        <span className="flutes" aria-hidden="true" />
        <nav aria-label={t.nav.menu} className="wrap relative flex-1 overflow-y-auto pt-4">
          <ul>
            {[...SECTIONS, 'contact'].map((id, i) => (
              <li key={id} className="menu-line" style={{ '--i': i }}>
                <a href={`#${id}`} onClick={close} className="t-display block py-2.5 text-[clamp(2.25rem,11.5vw,3.75rem)]">
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="wrap relative grid gap-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
          <a href="#contact" onClick={close} className="btn btn-white">
            {t.nav.cta}
            <Swap />
          </a>
          <div className="grid grid-cols-2 gap-3">
            <a href={waLink(t.contact.quick(t.contact.general))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost px-3">
              <WhatsAppIcon className="size-[1.1875rem]" />
              WhatsApp
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost px-3">
              <InstagramIcon className="size-[1.1875rem]" />@{INSTAGRAM_HANDLE}
            </a>
          </div>
          <p className="mt-2 flex justify-between text-sm text-white/75">
            <span>{t.hero.place}</span>
            <span className="t-num">{time}</span>
          </p>
        </div>
      </div>
    </>
  );
}
