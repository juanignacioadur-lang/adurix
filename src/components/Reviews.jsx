import { PROJECTS } from '../content/site.js';
import { withDot } from '../lib/typography.jsx';
import { ArrowUpRight, Lines, Reveal } from './ui.jsx';

export function Reviews({ t }) {
  const quotes = t.work.cases.filter((c) => c.quote);
  return (
    <section id="reviews" className="bg-paper pb-(--section)">
      <div className="wrap">
        <Lines as="h2" lines={[withDot(t.reviews.title)]} className="t-display h-xl max-w-[12ch]" />
      </div>
      <Reveal as="ul" className="quotes" aria-label={t.reviews.label}>
        {quotes.map((c) => {
          const project = PROJECTS[c.id];
          return (
            <li key={c.id} className="quote" style={{ background: project.stage, color: project.stageInk }}>
              <figure>
                <svg viewBox="0 0 40 30" fill="currentColor" className="h-7 w-auto opacity-60" aria-hidden="true">
                  <path d="M0 30V18C0 7.500 5.500 1.500 16 0v6.500c-5 1.200-7.500 4-7.700 8.500H16v15zm24 0V18C24 7.500 29.500 1.500 40 0v6.500c-5 1.200-7.500 4-7.700 8.500H40v15z" />
                </svg>
                <blockquote>{c.quote.text}</blockquote>
                <figcaption>
                  <span>
                    <b>{c.quote.who}</b>
                    <span className="block opacity-85">{c.quote.org}</span>
                  </span>
                  <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${t.work.visit}: ${c.name} (${t.a11y.newTab})`}>
                    <ArrowUpRight className="size-5" />
                  </a>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </Reveal>
    </section>
  );
}
