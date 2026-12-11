import { useRef } from 'react';
import { isCalm, useScrollProgress } from '../lib/hooks.js';
import { Reveal } from './ui.jsx';

/** The isotipo with its reading: the A in front, the stroke behind it draws the X. */
function MarkDiagram({ className = '', label }) {
  return (
    <svg viewBox="0 0 360 190" className={className} role="img" aria-label={label}>
      <g stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.75" strokeDasharray="2 3">
        <line x1="0" y1="20" x2="360" y2="20" />
        <line x1="0" y1="170" x2="360" y2="170" />
      </g>
      <g transform="translate(85.5 20) scale(1.5)">
        <polygon fill="var(--color-blue-bright)" points="52,100 74,100 86.5,75.96 75.5,54.81" />
        <polygon fill="var(--color-blue-bright)" points="104,0 126,0 102.5,45.19 91.5,24.04" />
        <polygon fill="currentColor" points="0,100 52,0 74,0 126,100 104,100 63,21.15 22,100" />
      </g>
      <g stroke="currentColor" strokeWidth="0.75">
        <line x1="42" y1="95" x2="118" y2="95" />
        <line x1="244" y1="95" x2="318" y2="95" />
      </g>
      <g fill="currentColor">
        <circle cx="118" cy="95" r="2" />
        <circle cx="244" cy="95" r="2" />
        <text x="28" y="100.500" textAnchor="middle" className="text-[17px] font-bold">
          A
        </text>
        <text x="332" y="100.500" textAnchor="middle" className="text-[17px] font-bold">
          X
        </text>
      </g>
    </svg>
  );
}

/** Big paragraph whose words light up as the visitor scrolls through it. */
function Statement({ lines }) {
  const ref = useRef(null);
  useScrollProgress(
    ref,
    (el, progress) => {
      if (isCalm()) return;
      const lit = Math.round(progress * el.children.length);
      [...el.children].forEach((word, i) => {
        word.dataset.on = i < lit;
      });
    },
    { from: 0.88, to: 0.62 },
  );
  const words = lines.join(' ').split(' ');
  return (
    <p ref={ref} className="statement">
      {words.map((word, i) => (
        <span key={i}>{word} </span>
      ))}
    </p>
  );
}

export function Studio({ t }) {
  const s = t.studio;

  return (
    <section id="studio" className="bg-paper py-(--section)">
      <div className="wrap">
        <h2 className="sr-only">{s.label}</h2>
        <Statement lines={s.statement} />

        <dl className="stats">
          {s.stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 70}>
              <dt>{stat.label}</dt>
              <dd className="t-num">{stat.value}</dd>
            </Reveal>
          ))}
        </dl>

        <div className="mt-[clamp(1.25rem,2vw,1.5rem)] grid gap-[clamp(1.25rem,2vw,1.5rem)] lg:grid-cols-[5fr_7fr]">
          <Reveal className="az on-dark">
            <MarkDiagram className="w-full" label={`ADURIX — ${s.az.title}`} />
            <div>
              <h3 className="t-title text-[clamp(1.75rem,2.6vw,2.375rem)]">{s.az.title}</h3>
              <p className="mt-3 text-[1.0625rem] leading-[1.45] text-white/80">{s.az.text}</p>
              <p className="mt-3 text-sm text-white/65">* {s.az.note}</p>
            </div>
          </Reveal>

          <Reveal delay={90} className="journey">
            <h3 className="t-title text-[clamp(1.75rem,2.6vw,2.375rem)]">{s.journey.title}</h3>
            <ul>
              {s.journey.items.map((item) => (
                <li key={item.period}>
                  <span className="t-num">{item.period}</span>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
