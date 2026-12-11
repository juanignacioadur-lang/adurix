import { useEffect, useRef } from 'react';
import { PROJECTS } from '../content/site.js';
import { useScrollLock } from '../lib/hooks.js';
import { Check, Close, Swap } from './ui.jsx';

/** Everything about one project: what was built, with what, and what the client says. */
export default function CaseSheet({ c, t, onClose }) {
  const dialog = useRef(null);
  const project = PROJECTS[c.id];
  const w = t.work;
  useScrollLock();

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const close = () => dialog.current.close();

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="sheet-in">
        <header className="sheet-head" style={{ background: project.stage, color: project.stageInk }}>
          <div>
            <p className="text-[0.9375rem] font-medium">{c.sector}</p>
            <h2 id="sheet-title" className="t-display mt-2 text-[clamp(2.25rem,5vw,3.25rem)]">
              {c.name}
            </h2>
            <p className="mt-3 max-w-sm text-[0.9375rem] leading-snug">{c.kind}</p>
          </div>
          <button type="button" onClick={close} aria-label={t.a11y.close} className="sheet-close">
            <Close className="size-5" />
          </button>
        </header>

        <div className="grid gap-9 p-6 sm:p-9">
          <p className="t-lede">{c.summary}</p>

          <div>
            <h3 className="text-lg font-semibold tracking-[-0.015em]">{w.built}</h3>
            <ul className="mt-3">
              {c.built.map((item) => (
                <li key={item} className="flex gap-3 border-t border-ink/12 py-3 leading-snug last:border-b">
                  <Check className="mt-[0.2em] size-4 flex-none text-blue" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {c.quote && (
            <figure className="rounded-3xl p-6 sm:p-7" style={{ background: project.stage, color: project.stageInk }}>
              <blockquote className="text-[1.1875rem] font-medium leading-[1.32] tracking-[-0.015em]">“{c.quote.text}”</blockquote>
              <figcaption className="mt-5 text-[0.9375rem] leading-snug">
                <b className="font-semibold">{c.quote.who}</b>
                <span className="block opacity-80">{c.quote.org}</span>
              </figcaption>
            </figure>
          )}

          <div>
            <h3 className="text-lg font-semibold tracking-[-0.015em]">{w.stack}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {c.stack.map((item) => (
                <li key={item} className="rounded-full bg-bone px-4 py-1.5 text-[0.9375rem]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <footer className="sheet-foot">
          <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-ink w-full">
            {w.visit}
            <Swap />
          </a>
        </footer>
      </div>
    </dialog>
  );
}
