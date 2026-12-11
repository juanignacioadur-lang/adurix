import { useEffect, useRef, useState } from 'react';
import { waLink } from '../content/site.js';
import { initials, money } from '../lib/format.js';
import { isCalm, useGlide, useInView } from '../lib/hooks.js';
import { withDot } from '../lib/typography.jsx';
import { Calculator } from './Calculator.jsx';
import { PhoneFrame } from './Devices.jsx';
import { FoodIcon } from './FoodIcon.jsx';
import { Bag, Check, Lines, Minus, Plus, Reveal, Swap, Ticks, WhatsAppIcon } from './ui.jsx';

const INK = '#0c0c0d';
const COLORS = [
  { value: '#ffc21a', ink: INK },
  { value: '#d81f2a', ink: '#fff' },
  { value: '#f26a1b', ink: INK },
  { value: '#12803c', ink: '#fff' },
  { value: '#2030e8', ink: '#fff' },
  { value: '#7433e0', ink: '#fff' },
];
const DELIVERY = 2500;
const APP_SHARE = 0.25;

const EMPTY = [0, 0, 0, 0];
const SAMPLE = [1, 0, 1, 0];
// The first time the phone shows up, someone orders on it.
const SCRIPT = [
  [900, 0],
  [1800, 2],
  [2600, 0],
];

/* ------------------------------------------------------------------ *
 *  The customer's side: a small working store
 * ------------------------------------------------------------------ */
function Store({ o, name, kind, cart, tap, sent, onQty, onSend, total }) {
  const count = cart.reduce((a, b) => a + b, 0);
  return (
    <div className="store">
      <div className="store-head">
        <span className="store-logo">{initials(name)}</span>
        <span className="min-w-0">
          <b className="block truncate">{name}</b>
          <small>
            <i /> {o.open} · {o.wait}
          </small>
        </span>
      </div>

      <div className="store-body">
        <p className="store-title">{o.menu}</p>
        <ul>
          {kind.items.map((item, i) => (
            <li key={`${kind.id}-${i}`} className="store-item" data-tap={tap?.item === i ? tap.n % 2 : undefined}>
              <span className="store-tile">
                <FoodIcon name={item.icon} className="w-[68%]" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block">{item.name}</b>
                <small className="line-clamp-2">{item.desc}</small>
                <strong className="t-num">{money(item.price)}</strong>
              </span>
              <span className="store-qty">
                {cart[i] > 0 && (
                  <>
                    <button type="button" onClick={() => onQty(i, -1)} aria-label={`${o.remove} ${item.name}`}>
                      <Minus className="size-3.5" />
                    </button>
                    <span className="t-num" aria-hidden="true">
                      {cart[i]}
                    </span>
                  </>
                )}
                <button type="button" className="is-add" onClick={() => onQty(i, 1)} aria-label={`${o.add} ${item.name}`}>
                  <Plus className="size-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <button type="button" className="store-cta" disabled={!count || sent} onClick={onSend}>
        {sent ? <Check className="size-4" /> : <Bag className="size-4" />}
        <span>{sent ? o.sentBtn : count ? o.cart : o.empty}</span>
        {count > 0 && <strong className="t-num">{money(total)}</strong>}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  The restaurant's side: the order, as it lands on WhatsApp
 * ------------------------------------------------------------------ */
function Chat({ o, name, kind, cart, sent, total }) {
  const chat = o.chat;
  const lines = kind.items.map((item, i) => ({ ...item, i, qty: cart[i] })).filter((l) => l.qty > 0);

  return (
    <div className="chat">
      <div className="chat-head">
        <span className="store-logo">{initials(name)}</span>
        <span className="min-w-0 flex-1">
          <b className="block truncate">{name}</b>
          <small>{chat.online}</small>
        </span>
        <WhatsAppIcon className="size-7 flex-none text-[#1da851]" />
      </div>

      <div className="chat-body">
        <p className="chat-day">{chat.today}</p>

        {lines.length === 0 ? (
          <p className="bubble bubble-draft">{chat.waiting}</p>
        ) : (
          <div className={`bubble ${sent ? '' : 'bubble-draft'}`}>
            <p>{chat.hello}</p>
            <div className="ticket">
              <p className="ticket-id">{chat.order}</p>
              <ul>
                {lines.map((l) => (
                  <li key={`${kind.id}-${l.i}-${l.qty}`}>
                    <b className="t-num">{l.qty}×</b>
                    <span>{l.name}</span>
                    <span className="t-num">{money(l.price * l.qty)}</span>
                  </li>
                ))}
                <li className="text-mute">
                  <b />
                  <span>{chat.delivery}</span>
                  <span className="t-num">{money(DELIVERY)}</span>
                </li>
              </ul>
              <p className="ticket-total">
                {chat.total}
                <span className="t-num">{money(total)}</span>
              </p>
            </div>
            <p>{chat.pay}</p>
            <p>{chat.client}</p>
            <p className="bubble-meta">
              {sent ? (
                <>
                  21:47 <Ticks className="w-[1.125rem] text-[#2f9fe0]" />
                </>
              ) : (
                chat.draft
              )}
            </p>
          </div>
        )}

        {sent && (
          <div className="bubble bubble-own">
            <p>{chat.reply}</p>
            <p className="bubble-meta">
              21:48 <Ticks className="w-[1.125rem] text-[#2f9fe0]" />
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Orders({ t }) {
  const o = t.orders;
  const [name, setName] = useState('');
  const [kindIndex, setKindIndex] = useState(0);
  const [color, setColor] = useState(0);
  const [cart, setCart] = useState(EMPTY);
  const [tap, setTap] = useState(null);
  const [sent, setSent] = useState(false);
  const touched = useRef(false);
  const chatRef = useRef(null);
  const [phoneRef, phoneInView] = useInView({ threshold: 0.4, rootMargin: '0px' });

  const kind = o.kinds[kindIndex];
  const shownName = name.trim() || o.nameDefault;
  const brand = COLORS[color];
  const subtotal = kind.items.reduce((sum, item, i) => sum + item.price * cart[i], 0);
  const total = subtotal ? subtotal + DELIVERY : 0;
  const own = useGlide(subtotal);
  const app = useGlide(subtotal * (1 - APP_SHARE));

  const bump = (i, step) => {
    setCart((prev) => prev.map((q, k) => (k === i ? Math.max(0, Math.min(9, q + step)) : q)));
    setSent(false);
    if (step > 0) setTap((prev) => ({ item: i, n: (prev?.n ?? 0) + 1 }));
  };

  // Nobody has touched anything yet: show how it works.
  useEffect(() => {
    if (!phoneInView || touched.current) return undefined;
    const steps = isCalm() ? SCRIPT.map(([, i]) => [0, i]) : SCRIPT;
    const ids = steps.map(([ms, i]) =>
      setTimeout(() => {
        if (!touched.current) bump(i, 1);
      }, ms),
    );
    return () => ids.forEach(clearTimeout);
  }, [phoneInView]);

  const onQty = (i, step) => {
    touched.current = true;
    bump(i, step);
  };

  const onKind = (i) => {
    touched.current = true;
    setKindIndex(i);
    setCart(SAMPLE);
    setSent(false);
  };

  const onSend = () => {
    touched.current = true;
    setSent(true);
    // On a phone the conversation is further down: take the visitor there.
    if (window.matchMedia('(max-width: 63.99rem)').matches) {
      chatRef.current?.scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' });
    }
  };

  return (
    <section id="orders" className="orders on-dark" style={{ '--brand': brand.value, '--brand-ink': brand.ink }}>
      <div className="wrap">
        <header className="grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_25rem] lg:items-end">
          <Lines as="h2" lines={[o.title[0], withDot(o.title[1], 'text-blue-bright')]} className="t-display h-xl" />
          <Reveal as="p" delay={120} className="t-lede max-w-lg text-white/75 lg:pb-3">
            {o.intro}
          </Reveal>
        </header>

        <div className="bench">
          <div className="bench-form">
            <div>
              <label htmlFor="demo-name" className="bench-label">
                {o.name}
              </label>
              <input
                id="demo-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={o.namePh}
                maxLength={24}
                autoComplete="off"
                className="bench-input"
              />
            </div>

            <fieldset>
              <legend className="bench-label">{o.kind}</legend>
              <div className="bench-kinds">
                {o.kinds.map((k, i) => (
                  <button key={k.id} type="button" aria-pressed={kindIndex === i} onClick={() => onKind(i)}>
                    <FoodIcon name={k.items[0].icon} className="size-6 flex-none" />
                    {k.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="bench-label">{o.color}</legend>
              <div className="flex flex-wrap gap-2.5">
                {COLORS.map((c, i) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={color === i}
                    aria-label={o.colors[i]}
                    onClick={() => setColor(i)}
                    className="bench-color"
                    style={{ '--swatch': c.value }}
                  />
                ))}
              </div>
            </fieldset>
          </div>

          <div className="bench-phone" ref={phoneRef}>
            <span className="flutes" aria-hidden="true" />
            <PhoneFrame>
              <Store
                o={o}
                name={shownName}
                kind={kind}
                cart={cart}
                tap={tap}
                sent={sent}
                onQty={onQty}
                onSend={onSend}
                total={total}
              />
            </PhoneFrame>
          </div>

          <div className="bench-chat" ref={chatRef}>
            <Chat o={o} name={shownName} kind={kind} cart={cart} sent={sent} total={total} />
          </div>

          <div className="bench-keep">
            <dl>
              <div>
                <dt>{o.keep.own}</dt>
                <dd className="t-num">{money(own)}</dd>
                <i style={{ '--w': subtotal ? 1 : 0 }} />
              </div>
              <div className="is-app">
                <dt>{o.keep.app}</dt>
                <dd className="t-num">{money(app)}</dd>
                <i style={{ '--w': subtotal ? 1 - APP_SHARE : 0 }} />
              </div>
            </dl>
            <a href={waLink(o.message(name.trim(), kind.name))} target="_blank" rel="noopener noreferrer" className="btn btn-white w-full">
              {o.cta}
              <Swap />
            </a>
          </div>
        </div>
        <p className="mt-4 text-sm text-white/62">{o.note}</p>

        <Calculator t={t} />
      </div>
    </section>
  );
}
