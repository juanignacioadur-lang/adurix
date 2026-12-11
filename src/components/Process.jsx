import { useRef } from 'react';
import { useScrollProgress } from '../lib/hooks.js';
import { withDot } from '../lib/typography.jsx';
import { Lines } from './ui.jsx';

const LAMBDA = '0,100 52,0 74,0 126,100 104,100 63,21.15 22,100';
const RISE = ['52,100 74,100 86.5,75.96 75.5,54.81', '104,0 126,0 102.5,45.19 91.5,24.04'];
const dots = (points) =>
  points.split(' ').map((p) => {
    const [x, y] = p.split(',');
    return <circle key={p} cx={x} cy={y} r="2.1" />;
  });

// The logo gets built as the project moves forward: points, outline, body and lift-off.
const STAGES = [
  <g key="idea">
    <g stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="2.5 2.5">
      <path d="M-30 0h186M-30 100h186M-10.400 120 62.400-20M63.600-20l72.800 140M41.600 120 136.400-20" />
    </g>
    <g fill="var(--color-blue)">{dots(LAMBDA)}</g>
  </g>,
  <g key="design">
    <g stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="2.5 2.5">
      <path d="M-30 0h186M-30 100h186" />
    </g>
    <g fill="none" strokeWidth="1.400" strokeLinejoin="round">
      {RISE.map((p) => (
        <polygon key={p} points={p} stroke="var(--color-blue)" />
      ))}
      <polygon points={LAMBDA} stroke="currentColor" fill="var(--color-paper)" fillOpacity="0" />
    </g>
    <g fill="currentColor">{dots(LAMBDA)}</g>
    <g fill="var(--color-blue)">{RISE.flatMap((p) => dots(p))}</g>
  </g>,
  <g key="build">
    <g fill="none" stroke="var(--color-blue)" strokeWidth="1.400" strokeDasharray="3 2.500">
      {RISE.map((p) => (
        <polygon key={p} points={p} />
      ))}
    </g>
    <polygon points={LAMBDA} fill="currentColor" />
  </g>,
  <g key="launch">
    <g className="step-launch" fill="var(--color-blue-mist)">
      {RISE.map((p) => (
        <polygon key={p} points={p} />
      ))}
    </g>
    <polygon points={LAMBDA} fill="currentColor" />
  </g>,
];

export function Process({ t }) {
  const p = t.process;
  const list = useRef(null);
  useScrollProgress(
    list,
    (el, progress) => {
      el.style.setProperty('--p', progress.toFixed(4));
      const count = el.children.length;
      [...el.children].forEach((step, i) => {
        step.dataset.on = progress > (i + 0.15) / count;
      });
    },
    { from: 0.8, to: 0.62 },
  );

  return (
    <section id="process" className="bg-paper pb-(--section)">
      <div className="wrap">
        <Lines as="h2" lines={[p.title[0], withDot(p.title[1])]} className="t-display h-xl" />
        <ol ref={list} className="steps">
          {p.steps.map((step, i) => (
            <li key={step.t} className="step">
              <div className="step-tile" data-last={i === p.steps.length - 1}>
                <svg viewBox="-22 -22 170 144" aria-hidden="true">
                  {STAGES[i]}
                </svg>
              </div>
              <div>
                <h3 className="t-title text-[1.625rem] lg:text-[2rem]">{step.t}</h3>
                <p className="mt-2 max-w-sm leading-[1.45] text-mute lg:mt-3">{step.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
