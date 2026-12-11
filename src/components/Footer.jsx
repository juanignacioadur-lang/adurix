import { INSTAGRAM_HANDLE, INSTAGRAM_URL, PROJECTS, TIME_ZONE, WHATSAPP_DISPLAY, waLink } from '../content/site.js';
import { useClock } from '../lib/hooks.js';
import { Logo } from './Logo.jsx';
import { ArrowUpRight, InstagramIcon, Reveal, Swap, WhatsAppIcon } from './ui.jsx';

const YEAR = new Date().getFullYear();
const SECTIONS = ['work', 'orders', 'services', 'studio', 'faq', 'contact'];

export function Footer({ t }) {
  const f = t.footer;
  const time = useClock(TIME_ZONE);

  return (
    <footer className="on-dark bg-ink pb-8 pt-16 text-paper [--logo-accent:var(--color-blue-bright)] lg:pt-24">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-5">
            <p className="t-title max-w-sm text-[clamp(1.75rem,2.9vw,2.625rem)]">{f.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#contact" className="btn btn-white max-sm:w-full">
                {t.nav.cta}
                <Swap />
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost max-sm:w-full">
                <InstagramIcon className="size-5" />@{INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          <nav aria-label={f.sitemap} className="lg:col-span-2 lg:col-start-7">
            <h2 className="text-[0.9375rem] font-semibold">{f.sitemap}</h2>
            <ul className="mt-3 text-white/72">
              {SECTIONS.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className="link inline-block py-1.5 hover:text-white">
                    {t.nav[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h2 className="text-[0.9375rem] font-semibold">{f.live}</h2>
            <ul className="mt-3 text-white/72">
              {t.work.cases.map((c) => (
                <li key={c.id}>
                  <a href={PROJECTS[c.id].url} target="_blank" rel="noopener noreferrer" className="link inline-block py-1.5 hover:text-white">
                    {c.name}
                    <ArrowUpRight className="ml-1.5 inline size-3.5 align-[-0.1em]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-2">
            <h2 className="text-[0.9375rem] font-semibold">{f.talk}</h2>
            <ul className="mt-3 text-white/72">
              <li>
                <a
                  href={waLink(t.contact.quick(t.contact.general))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link t-num inline-flex items-center gap-2 whitespace-nowrap py-1.5 hover:text-white"
                >
                  <WhatsAppIcon className="size-4" />
                  {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li className="py-1.5">{t.hero.place}</li>
              <li className="py-1.5">
                {f.time} <span className="t-num text-white">{time}</span>
              </li>
            </ul>
          </div>
        </div>

        <Reveal className="mt-16 lg:mt-24">
          <Logo className="h-auto w-full" title="ADURIX" />
        </Reveal>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm text-white/70 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <span suppressHydrationWarning>
            © {YEAR} ADURIX · Creative Dev Studio. {f.rights}
          </span>
          <span>{f.made}</span>
          <a href="#top" className="link self-start font-semibold text-white lg:self-auto">
            {f.top} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
