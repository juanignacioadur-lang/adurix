import { Mark } from './Logo.jsx';

/** Band of services that crosses the page. Decorative: the same words are in the sections. */
export function Marquee({ t }) {
  const items = [...t.marquee, ...t.marquee];
  return (
    <div className="marquee-clip" aria-hidden="true">
      <div className="marquee">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <ul key={half}>
              {items.map((item, i) => (
                <li key={i}>
                  {item}
                  <Mark className="h-[0.62em] text-white [--logo-accent:var(--color-blue-mist)]" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
