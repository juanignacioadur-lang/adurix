import { useState } from 'react';
import { waLink } from '../content/site.js';
import { withDot } from '../lib/typography.jsx';
import { Lines, Reveal, Swap, WhatsAppIcon } from './ui.jsx';

export function Faq({ t }) {
  const f = t.faq;
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="bg-paper pb-(--section)">
      <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Lines as="h2" lines={[f.title[0], withDot(f.title[1])]} className="t-display text-[clamp(2.35rem,4.4vw,4.25rem)]" />
          <Reveal delay={150} className="mt-8 max-lg:hidden">
            <p className="text-lg text-mute">{f.more}</p>
            <a href={waLink(t.contact.quick(f.topic))} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-4">
              <WhatsAppIcon className="size-5" />
              {f.ask}
              <Swap />
            </a>
          </Reveal>
        </div>

        <div>
          <Reveal className="border-b border-ink/15">
            {f.items.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q} className="border-t border-ink/15">
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="group flex w-full items-center justify-between gap-5 py-5 text-left lg:py-6"
                    >
                      <span className="text-[1.1875rem] font-[620] leading-snug tracking-[-0.02em] transition-colors duration-300 group-hover:text-blue lg:text-[1.4375rem]">
                        {item.q}
                      </span>
                      <span className="faq-icon">
                        <span className="acc-icon" aria-hidden="true" />
                      </span>
                    </button>
                  </h3>
                  <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="acc-panel" data-open={isOpen} inert={!isOpen}>
                    <div>
                      <p className="acc-inner max-w-2xl pb-7 text-[1.0625rem] leading-[1.5] text-mute">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
          <a href={waLink(t.contact.quick(f.topic))} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-8 w-full lg:hidden">
            <WhatsAppIcon className="size-5" />
            {f.ask}
            <Swap />
          </a>
        </div>
      </div>
    </section>
  );
}
