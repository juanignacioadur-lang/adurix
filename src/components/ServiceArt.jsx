import { Bag, Plus } from './ui.jsx';

// Small animated scenes, one per service. Decorative: the text of each card says it all.

/** A kitchen printer that keeps spitting out orders. */
export function ArtOrders({ a }) {
  return (
    <div className="art art-orders">
      <div className="printer" />
      <div className="printout">
        <div className="paper">
          <p className="flex justify-between">
            <b>{a.ticket}</b>
            <span>21:47</span>
          </p>
          <ul>
            {a.ticketLines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="paper-total">
            {a.ticketTotal} <b>$32.500</b>
          </p>
          <i className="paper-code" />
        </div>
      </div>
    </div>
  );
}

const PRODUCTS = [
  { price: '$18.900', tint: '#e2e4ff', draw: <path d="M17 7 5 13.500l4 9 5.500-2.500V41h19V20l5.500 2.500 4-9L31 7c-1.500 3.500-4 5-7 5s-5.500-1.500-7-5z" /> },
  {
    price: '$42.500',
    tint: '#2030e8',
    ink: '#fff',
    draw: (
      <path d="M4 30.500V19c3 1.500 6 1 8-1.500l3.500-4.500c1-1.200 2.700-1.300 3.800-.200l11 10.700c1.600 1.500 3.500 2.400 5.700 2.700l3.500.500c3 .400 5 2.500 5 5.300v2.500c0 1.500-1.200 2.500-2.500 2.500H6.500A2.500 2.500 0 0 1 4 34.500z" />
    ),
  },
  {
    price: '$9.800',
    tint: '#ffe9ad',
    draw: <path d="M9 10h24v5h3.500a8 8 0 0 1 0 16H33v3a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6zm24 9v8h3.200a4 4 0 0 0 0-8z" fillRule="evenodd" />,
  },
];

/** A store where the cart fills up by itself. */
export function ArtShop({ a }) {
  return (
    <div className="art art-shop">
      <div className="shop">
        <div className="shop-bar">
          <b>{a.shop}</b>
          <span className="shop-cart">
            <Bag className="size-4" />
            <span className="shop-count">
              <b>1</b>
              <b>2</b>
            </span>
          </span>
        </div>
        <ul>
          {PRODUCTS.map((p) => (
            <li key={p.price}>
              <span className="shop-pic" style={{ background: p.tint, color: p.ink }}>
                <svg viewBox="0 0 48 48" fill="currentColor">
                  {p.draw}
                </svg>
              </span>
              <span className="shop-price">
                <b>{p.price}</b>
                <i>
                  <Plus className="size-3" />
                </i>
              </span>
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 20 20" className="shop-cursor">
          <path d="M3 2l5.200 15 2.600-6.200L17 8.200z" fill="#0c0c0d" stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/** Someone looks the business up and finds it first. */
export function ArtSearch({ a }) {
  return (
    <div className="art art-search">
      <div className="search-box">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.700" className="size-5 flex-none">
          <circle cx="7" cy="7" r="4.500" />
          <path d="m10.500 10.500 3.500 3.500" />
        </svg>
        <span className="search-typed" style={{ '--n': a.search.length }}>
          {a.search}
        </span>
      </div>
      <div className="search-result">
        <span className="search-logo">TN</span>
        <span className="min-w-0">
          <b>{a.result}</b>
          <small>{a.resultText}</small>
        </span>
      </div>
      <div className="search-result is-dim">
        <span className="search-logo" />
        <span className="flex-1">
          <i style={{ width: '62%' }} />
          <i style={{ width: '88%' }} />
        </span>
      </div>
    </div>
  );
}

const BARS = [0.42, 0.36, 0.5, 0.58, 0.82, 1, 0.74];

/** The numbers of the week on the owner's panel. */
export function ArtPanel({ a }) {
  return (
    <div className="art art-panel">
      <div className="panel">
        <p>
          <span>{a.sales}</span>
          <b className="t-num">$1.284.500</b>
        </p>
        <ul>
          {BARS.map((h, i) => (
            <li key={i}>
              <i style={{ '--h': h, '--n': i }} data-top={h === 1} />
              <span>{a.days[i]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
