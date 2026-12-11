// Same condition as the hover-scroll rule in index.css.
const POINTER_DESKTOP = '(hover: hover) and (min-width: 64rem)';

/** Phone body. Holds whatever is passed as children. */
export function PhoneFrame({ className = '', style, children }) {
  return (
    <div className={`phone ${className}`} style={style}>
      <div className="phone-body">
        <div className="phone-screen">{children}</div>
      </div>
    </div>
  );
}

/**
 * Phone holding a real mobile capture.
 * With `pan`, a tall capture scrolls slowly inside the screen.
 */
export function Phone({ shot, alt = '', pan = false, className = '', style }) {
  return (
    <PhoneFrame className={`${pan ? 'phone-pan' : ''} ${className}`} style={style}>
      <picture>
        <source type="image/avif" srcSet={shot.avif} />
        <img src={shot.webp} alt={alt} width="600" height={pan ? 4000 : 1298} loading="lazy" decoding="async" draggable="false" />
      </picture>
    </PhoneFrame>
  );
}

/**
 * Browser frame holding a real desktop capture. On pointer devices it loads a
 * tall capture of the page, which scrolls when the parent `.case-stage` is hovered.
 */
export function Browser({ project, alt = '' }) {
  const { shots, domain } = project;
  const sizes = '(min-width: 64rem) 60vw, 92vw';
  return (
    <div className="browser">
      <div className="browser-bar">
        <span className="browser-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="flex h-[1.625rem] min-w-0 max-w-[60%] items-center rounded-full bg-white/10 px-4 text-[0.75rem] text-white/80">
          <span className="truncate">{domain}</span>
        </span>
      </div>
      <div className="browser-view">
        <picture>
          <source media={POINTER_DESKTOP} type="image/avif" srcSet={shots.scroll.avif} />
          <source media={POINTER_DESKTOP} type="image/webp" srcSet={shots.scroll.webp} />
          <source type="image/avif" srcSet={`${shots.desktopSm.avif} 960w, ${shots.desktop.avif} 1600w`} sizes={sizes} />
          <source type="image/webp" srcSet={`${shots.desktopSm.webp} 960w, ${shots.desktop.webp} 1600w`} sizes={sizes} />
          <img src={shots.desktop.webp} alt={alt} width="1600" height="1000" loading="lazy" decoding="async" draggable="false" />
        </picture>
      </div>
    </div>
  );
}
