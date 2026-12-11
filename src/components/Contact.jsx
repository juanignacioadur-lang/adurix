import { useRef, useState } from 'react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_DISPLAY, waLink } from '../content/site.js';
import { withDot } from '../lib/typography.jsx';
import { Mark } from './Logo.jsx';
import { InstagramIcon, Lines, Reveal, Swap, Ticks, WhatsAppIcon } from './ui.jsx';

/** Shows *bold* the way WhatsApp does. */
const formatted = (text) => text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

/**
 * The brief is written as a sentence: what the visitor fills in is the WhatsApp
 * message we receive, and they see it being written.
 */
export function Contact({ t }) {
  const c = t.contact;
  const [type, setType] = useState(0);
  const [brand, setBrand] = useState('');
  const [details, setDetails] = useState('');
  const chips = useRef([]);

  const message = c.message({ type: c.types[type].full, brand: brand.trim(), details: details.trim() });

  const onSubmit = (e) => {
    e.preventDefault();
    window.open(waLink(message), '_blank', 'noopener,noreferrer');
  };

  // Radio group keyboard support: arrows move the selection.
  const onChipKey = (e, i) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + c.types.length) % c.types.length;
    setType(next);
    chips.current[next]?.focus();
  };

  return (
    <section id="contact" className="contact on-blue">
      <span className="flutes" aria-hidden="true" />
      <Mark className="contact-mark" />

      <div className="wrap relative">
        <Lines as="h2" lines={[c.title[0], withDot(c.title[1], 'text-blue-mist')]} className="t-display text-[clamp(3.125rem,10.5vw,11rem)]" />
        <Reveal as="p" className="t-lede mt-6 max-w-xl text-white/88 lg:mt-8">
          {c.intro}
        </Reveal>

        <form onSubmit={onSubmit} className="contact-grid">
          <Reveal className="min-w-0">
            <div className="brief">
              <label htmlFor="brief-brand">{c.hi}</label>
              <input
                id="brief-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder={c.brandPh}
                aria-label={c.brandLabel}
                autoComplete="organization"
                maxLength={60}
                className="brief-input"
              />
            </div>

            <div role="radiogroup" aria-label={c.typeLabel} className="brief mt-5 lg:mt-7">
              <span>{c.need}</span>
              {c.types.map((option, i) => (
                <button
                  key={option.full}
                  ref={(el) => {
                    chips.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={type === i}
                  tabIndex={type === i ? 0 : -1}
                  onClick={() => setType(i)}
                  onKeyDown={(e) => onChipKey(e, i)}
                  className="chip"
                >
                  {option.short}
                </button>
              ))}
            </div>

            <div className="mt-9 lg:mt-11">
              <label htmlFor="brief-details" className="text-[1.0625rem] font-medium">
                {c.detailsLabel} <span className="text-white/80">({c.optional})</span>
              </label>
              <textarea
                id="brief-details"
                rows={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={c.detailsPh}
                maxLength={600}
                className="brief-input mt-3 block w-full resize-none text-xl leading-[1.4] lg:text-[1.375rem]"
              />
            </div>
          </Reveal>

          <Reveal delay={120} className="contact-card">
            <p className="text-[0.9375rem] font-semibold">{c.preview}</p>
            <div className="contact-bubble" aria-live="polite">
              <p>{formatted(message)}</p>
              <p className="bubble-meta">
                <Ticks className="w-[1.125rem] text-[#2f9fe0]" />
              </p>
            </div>
            <button type="submit" className="btn btn-ink mt-4 h-16 w-full text-[1.0625rem]">
              <WhatsAppIcon className="size-[1.375rem]" />
              {c.submit}
              <Swap />
            </button>
          </Reveal>
        </form>

        <div className="contact-direct">
          <span className="text-white/80">{c.direct}</span>
          <a href={waLink(c.quick(c.general))} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-6" />
            <span className="t-num">{WHATSAPP_DISPLAY}</span>
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            <InstagramIcon className="size-6" />@{INSTAGRAM_HANDLE}
          </a>
        </div>
      </div>
    </section>
  );
}
