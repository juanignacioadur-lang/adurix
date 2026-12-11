import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { HIGHLIGHTS, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../content/site.js';
import { Mark } from './Logo.jsx';
import { InstagramIcon, Swap, WhatsAppIcon } from './ui.jsx';

const loadViewer = () => import('./StoryViewer.jsx');
const StoryViewer = lazy(loadViewer);
const SEEN_KEY = 'adurix:stories';

function readSeen() {
  try {
    return JSON.parse(window.localStorage.getItem(SEEN_KEY)) || [];
  } catch {
    return [];
  }
}

const ICONS = {
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  layers: <path d="m12 3.5 9 5-9 5-9-5zM3.5 13l8.5 4.7 8.5-4.7M3.5 17.2l8.5 4.7 8.5-4.7" fill="none" stroke="currentColor" strokeWidth="1.9" />,
  flow: <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" />,
  quote: <path d="M4 18V11.5C4 7.6 6.2 5.6 10 5v3.1c-1.8.5-2.6 1.5-2.6 3.1H10V18zm10 0v-6.5c0-3.9 2.2-5.9 6-6.5v3.1c-1.800.5-2.600 1.5-2.600 3.100H20V18z" />,
  question: <path d="M12 16.4v-1.3c0-3 3.900-3.400 3.900-6.600 0-2.100-1.600-3.600-3.900-3.600-2.200 0-3.800 1.300-4.200 3.400M12 18.600v2.600" fill="none" stroke="currentColor" strokeWidth="2.600" />,
};

/** Round cover of a highlight, like the ones on the Instagram profile. */
export function Cover({ item }) {
  return (
    <span className="hl-cover" data-tone={item.tone}>
      {item.photo && <img src={item.photo} alt="" width="110" height="110" loading="lazy" decoding="async" draggable="false" />}
      {item.text && <b>{item.text}</b>}
      {item.icon === 'mark' && <Mark className="w-[46%]" />}
      {item.icon === 'whatsapp' && <WhatsAppIcon className="w-[48%]" />}
      {ICONS[item.icon] && (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-[42%]" aria-hidden="true">
          {ICONS[item.icon]}
        </svg>
      )}
    </span>
  );
}

export function Highlights({ t }) {
  const h = t.highlights;
  const [open, setOpen] = useState(null);
  const [seen, setSeen] = useState([]);
  const list = useRef(null);

  useEffect(() => {
    // After hydration: the covers already opened on this device lose their bright ring.
    const id = setTimeout(() => setSeen(readSeen()), 0);
    return () => clearTimeout(id);
  }, []);

  const markSeen = (id) =>
    setSeen((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(SEEN_KEY, JSON.stringify(next));
      } catch {
        // private mode: the ring just won't be remembered
      }
      return next;
    });

  return (
    <div className="hl fade-up" style={{ '--d': '520ms' }} onPointerEnter={loadViewer} onFocus={loadViewer}>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hl-profile" aria-label={`${t.a11y.instagram} (${t.a11y.newTab})`}>
        <InstagramIcon className="size-6 flex-none" />
        <span>@{INSTAGRAM_HANDLE}</span>
        <Swap className="text-sm" />
      </a>

      <ul ref={list} className="hl-list" aria-label={h.label}>
        {HIGHLIGHTS.map((item, i) => (
          <li key={item.id}>
            <button type="button" className="hl-item" data-seen={seen.includes(item.id)} onClick={() => setOpen(i)} aria-label={`${h.open}: ${h.names[item.id]}`}>
              <span className="hl-ring">
                <Cover item={item} />
              </span>
              <span className="hl-name">{h.names[item.id]}</span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <Suspense fallback={null}>
          <StoryViewer t={t} start={open} onSeen={markSeen} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </div>
  );
}
