import { waLink } from '../content/site.js';
import { useInView } from '../lib/hooks.js';
import { withDot } from '../lib/typography.jsx';
import { ArtOrders, ArtPanel, ArtSearch, ArtShop } from './ServiceArt.jsx';
import { ArrowUpRight, Check, Lines, Reveal } from './ui.jsx';

const ART = [ArtOrders, ArtShop, ArtSearch, ArtPanel];
const TONES = ['blue', 'white', 'ink', 'bone'];

function Service({ item, index, s, t }) {
  const [ref, live] = useInView({ once: false, rootMargin: '0px', threshold: 0.1 });
  const Art = ART[index];
  return (
    <article ref={ref} className={`svc ${index === 0 ? 'on-blue' : ''}`} data-tone={TONES[index]} data-live={live}>
      <div className="svc-art" aria-hidden="true">
        <Art a={s.art} />
      </div>
      <div className="svc-copy">
        <h3 className="t-title text-[clamp(1.75rem,2.7vw,2.5rem)]">{item.title}</h3>
        <p className="svc-desc">{item.desc}</p>
        <ul className="svc-list">
          {item.features.map((f) => (
            <li key={f}>
              <Check className="mt-[0.22em] size-4 flex-none" />
              {f}
            </li>
          ))}
        </ul>
        <a
          href={waLink(t.contact.quick(item.title))}
          target="_blank"
          rel="noopener noreferrer"
          className="svc-cta"
          aria-label={`${s.cta}: ${item.title} (WhatsApp, ${t.a11y.newTab})`}
        >
          {s.cta}
          <span>
            <ArrowUpRight className="size-[1.125rem]" />
          </span>
        </a>
      </div>
    </article>
  );
}

export function Services({ t }) {
  const s = t.services;
  return (
    <section id="services" className="bg-paper py-(--section)">
      <div className="wrap">
        <header className="grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_24rem] lg:items-end">
          <Lines as="h2" lines={[withDot(s.title)]} className="t-display h-xl max-w-[14ch]" />
          <Reveal as="p" delay={120} className="t-lede max-w-lg text-mute lg:pb-3">
            {s.intro}
          </Reveal>
        </header>
        <div className="svc-grid">
          {s.items.map((item, i) => (
            <Service key={item.title} item={item} index={i} s={s} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
