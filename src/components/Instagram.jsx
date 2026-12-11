import { useRef } from 'react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WALL } from '../content/site.js';
import { useAutoplay, useInView } from '../lib/hooks.js';
import { InstagramIcon, Reveal, Swap } from './ui.jsx';

function Reel({ piece }) {
  const ref = useRef(null);
  useAutoplay(ref, piece.src, { rootMargin: '0px' });
  return <video ref={ref} poster={piece.poster} muted loop playsInline preload="none" tabIndex={-1} style={{ aspectRatio: piece.ratio }} />;
}

function Piece({ piece, moving }) {
  if (piece.kind === 'video' && moving) return <Reel piece={piece} />;
  return <img src={piece.poster ?? piece.src} alt="" loading="lazy" decoding="async" draggable="false" style={{ aspectRatio: piece.ratio }} />;
}

// Six columns on wide screens, three on phones. Videos only play in the first copy of each,
// and only exist once the wall gets close: until then, a still that loads lazily.
const COLUMNS = [
  { pieces: WALL[0], time: '70s' },
  { pieces: WALL[1], time: '90s', up: true },
  { pieces: WALL[2], time: '78s' },
  { pieces: [...WALL[1]].reverse(), time: '84s', up: true, echo: true },
  { pieces: [...WALL[0]].reverse(), time: '96s', echo: true },
  { pieces: [...WALL[2]].reverse(), time: '74s', up: true, echo: true },
];

/** Moving wall with the pieces published on Instagram. */
export function Instagram({ t }) {
  const g = t.instagram;
  const [ref, near] = useInView({ rootMargin: '50% 0px', threshold: 0 });
  return (
    <section ref={ref} id="instagram" className="ig on-dark" aria-label={g.label}>
      <div className="ig-wall" aria-hidden="true">
        {COLUMNS.map((column, i) => (
          <div key={i} className="ig-column" data-echo={column.echo} style={{ '--time': column.time, '--from': column.up ? '-50%' : '0%', '--to': column.up ? '0%' : '-50%' }}>
            {[0, 1].map((copy) => (
              <div key={copy}>
                {column.pieces.map((piece, k) => (
                  <Piece key={k} piece={piece} moving={near && copy === 0 && !column.echo} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="wrap ig-copy">
        <Reveal as="h2" className="ig-handle">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            @{INSTAGRAM_HANDLE}
          </a>
        </Reveal>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 lg:mt-8">
          <p className="t-lede max-w-lg text-white/88">{g.text}</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-white max-sm:w-full">
            <InstagramIcon className="size-5" />
            {g.cta}
            <Swap />
          </a>
        </div>
      </div>
    </section>
  );
}
