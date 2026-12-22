import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useExperience } from '../../context/ExperienceContext';
import { useLenis } from '../../context/SmoothScrollContext';
import { chromeCopy, plates } from '../../data/portfolio';

const SECTION_ORDER = ['home', 'projects', 'about', 'stack', 'journey', 'contact'];
const TOTAL = String(plates.length).padStart(2, '0');

/**
 * Unified bottom dock — one fixed strip carrying:
 *   left    current plate readout (e.g. 02 / 07 · Home)
 *   centre  seven-stop plate scrubber (click a stop or scrub the rail)
 *   right   scroll-to-next-section control
 * Every stop reads from the same `plates` list used by the menu, stack
 * heading and footer, so numbering and naming never drift. It fades away
 * before the footer so the page ends cleanly, and is hidden on phones.
 */
export default function ModeScrubber() {
  const { lang } = useLanguage();
  const { openLens } = useExperience();
  const { scrollToId } = useLenis();
  const copy = chromeCopy[lang];
  const stops = plates.map((item) => ({
    id: item.id,
    no: item.no,
    name: item.short[lang],
  }));

  const [activeSection, setActiveSection] = useState('home');
  const [atBottom, setAtBottom] = useState(false);
  const [preview, setPreview] = useState(null);

  const railRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, index: 0 });
  const suppressClick = useRef(false);

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const marker = window.scrollY + window.innerHeight * 0.45;
      let id = 'home';
      for (const key of SECTION_ORDER) {
        const el = document.getElementById(key);
        if (!el) continue;
        if (el.getBoundingClientRect().top + window.scrollY <= marker) id = key;
      }
      setActiveSection(id);
      // Retire the fixed dock before the monumental footer enters the frame.
      const footer = document.querySelector('.site-footer');
      if (footer) {
        const top = footer.getBoundingClientRect().top;
        setAtBottom(top < window.innerHeight * 0.94);
      } else {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setAtBottom(max - window.scrollY < 200);
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const go = (id) => {
    if (id === 'lens') {
      openLens();
      return;
    }
    scrollToId(id, { hash: true });
  };

  const goNext = () => {
    const index = SECTION_ORDER.indexOf(activeSection);
    const target =
      index >= SECTION_ORDER.length - 1
        ? SECTION_ORDER[0]
        : SECTION_ORDER[Math.max(0, index + 1)];
    go(target);
  };

  const activePlate = plates.find((item) => item.id === activeSection) || plates[1];
  const activeIndex = stops.findIndex((stop) => stop.id === activeSection);

  const indexFromX = (clientX) => {
    const rail = railRef.current;
    if (!rail) return 0;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (stops.length - 1));
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    // Stop buttons carry their own click handlers; only bare rail presses drag.
    if (event.target.closest && event.target.closest('.scrubber__stop')) return;
    const index = indexFromX(event.clientX);
    dragRef.current = { active: true, startX: event.clientX, index };
    setPreview(index);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* best effort */
    }
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const index = indexFromX(event.clientX);
    drag.index = index;
    setPreview(index);
  };

  const onPointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* best effort */
    }
    const index = drag.index;
    setPreview(null);
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 80);
    go(stops[index].id);
  };

  return (
    <aside
      className={`dock ${atBottom ? 'is-hidden' : ''}`}
      data-component="bottom-dock"
      aria-label={copy.scrubAria}
    >
      <div className="dock__inner">
        <p className="mono dock__plate">
          <span className="dock__plate-no">
            {activePlate.no} / {TOTAL}
          </span>
          <span className="dock__sep" aria-hidden="true">
            ·
          </span>
          <span className="dock__plate-name">{activePlate.short[lang]}</span>
        </p>

        <nav className="scrubber" aria-label={copy.scrubAria} data-component="mode-scrubber">
          <div
            ref={railRef}
            className="scrubber__rail"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className="scrubber__ticks" aria-hidden="true" />
            <span className="scrubber__line" aria-hidden="true" />
            {stops.map((stop, index) => {
              const current = index === activeIndex;
              const shown = preview === null ? current : preview === index;
              return (
                <button
                  key={stop.id}
                  type="button"
                  className={`scrubber__stop ${current ? 'is-active' : ''} ${
                    shown ? 'is-shown' : ''
                  } ${index === 0 ? 'is-first' : ''} ${
                    index === stops.length - 1 ? 'is-last' : ''
                  }`}
                  style={{ left: `${(index / (stops.length - 1)) * 100}%` }}
                  aria-label={`${stop.no} ${stop.name}`}
                  aria-current={current ? 'true' : undefined}
                  onClick={() => {
                    if (suppressClick.current) {
                      suppressClick.current = false;
                      return;
                    }
                    go(stop.id);
                  }}
                >
                  <span className="scrubber__mark" aria-hidden="true" />
                  <span className="scrubber__label" aria-hidden="true">
                    <span className="scrubber__num">{stop.no}</span>
                    <span className="scrubber__name">{stop.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="dock__meta">
          <button
            type="button"
            className="dock__scroll"
            aria-label={copy.dockNextLabel}
            onClick={goNext}
          >
            {copy.dockScroll}
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
