import { useState } from 'react';
import { waLink } from '../content/site.js';
import { money } from '../lib/format.js';
import { useGlide } from '../lib/hooks.js';
import { Reveal, Swap, WhatsAppIcon } from './ui.jsx';

function Slider({ id, label, shown, value, min, max, step, onChange }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[1.0625rem] font-medium leading-snug tracking-[-0.01em]">
          {label}
        </label>
        <output htmlFor={id} className="t-num whitespace-nowrap text-[1.375rem] font-[680] tracking-[-0.035em]">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={shown}
        className="range mt-3"
        style={{ '--v': `${((value - min) / (max - min)) * 100}%` }}
      />
    </div>
  );
}

/** How much a restaurant leaves in delivery-app commissions. */
export function Calculator({ t }) {
  const c = t.calc;
  const [sales, setSales] = useState(3_000_000);
  const [rate, setRate] = useState(25);
  const loss = (sales * rate) / 100;
  const shown = useGlide(loss, 450);

  return (
    <Reveal className="calc on-blue">
      <span className="flutes" aria-hidden="true" />
      <div className="relative grid gap-8">
        <h3 className="t-title max-w-[15ch] text-[clamp(1.875rem,3.4vw,3.25rem)]">{c.title}</h3>
        <div className="grid gap-7">
          <Slider id="calc-sales" label={c.sales} shown={money(sales)} value={sales} min={300_000} max={12_000_000} step={100_000} onChange={setSales} />
          <Slider id="calc-rate" label={c.rate} shown={`${rate}%`} value={rate} min={10} max={35} step={1} onChange={setRate} />
        </div>
      </div>

      <div className="calc-result">
        <p aria-live="polite">
          <span className="calc-number t-num">{money(shown)}</span>
          <span className="mt-2 block text-[1.1875rem] font-medium tracking-[-0.015em]">{c.month}</span>
        </p>
        <p className="mt-5 text-[1.0625rem] leading-snug text-mute">
          <b className="t-num font-semibold text-ink">{money(shown * 12)}</b> {c.year}. {c.own}
        </p>
        <a href={waLink(c.message(money(sales), rate, money(loss)))} target="_blank" rel="noopener noreferrer" className="btn btn-blue mt-7 w-full">
          <WhatsAppIcon className="size-5" />
          {c.cta}
          <Swap />
        </a>
        <p className="mt-4 text-sm leading-snug text-mute">{c.note}</p>
      </div>
    </Reveal>
  );
}
