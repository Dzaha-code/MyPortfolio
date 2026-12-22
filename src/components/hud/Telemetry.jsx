import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useExperience } from '../../context/ExperienceContext';
import { chromeCopy, telescope } from '../../data/portfolio';
import {
  formatDawes,
  formatFocalLength,
  formatFocalRatio,
  formatFov,
  formatRaDec,
} from '../../utils/optics';

const SECTION_ORDER = ['home', 'projects', 'about', 'stack', 'journey', 'contact'];

/**
 * Whisper-quiet observatory HUD pinned to the viewport margins.
 * Opt-in: switched with the TELEMETRY link in the header (off by default).
 */
export default function Telemetry() {
  const { lang } = useLanguage();
  const { telemetry, lensOpen, focus } = useExperience();
  const copy = chromeCopy[lang];

  const [state, setState] = useState({ plateId: 'home', progress: 0, atBottom: false });
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerStamp = useRef(0);

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const marker = window.scrollY + window.innerHeight * 0.45;
      let activeId = 'home';
      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top + window.scrollY <= marker) activeId = id;
      }
      setState({
        plateId: activeId,
        progress,
        atBottom: max - window.scrollY < 240,
      });
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    const onPointer = (event) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (0.5 - event.clientY / window.innerHeight) * 2,
      };
      const now = performance.now();
      if (now - pointerStamp.current > 90) {
        pointerStamp.current = now;
        setPointer(pointerRef.current);
      }
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  const visible = telemetry && !lensOpen;
  const radec = formatRaDec(pointer.x, pointer.y, state.progress);

  return (
    <div
      className={`hud ${visible ? 'is-on' : ''} ${state.atBottom ? 'is-bottom' : ''}`}
      aria-hidden="true"
      data-component="telemetry-hud"
    >
      <div className="hud__grid">
        <span />
        <span />
        <span />
        <span />
      </div>

      <aside className="hud__side hud__side--left">
        <p>
          RA {radec.ra} · DEC {radec.dec}
        </p>
        <p>
          {copy.resolution} {formatDawes()} · Sgr A* · J2000
        </p>
      </aside>

      <aside className="hud__side hud__side--right">
        <p>
          {copy.fl} <span className="hud__fl">{formatFocalLength(focus)}</span> · Ø{' '}
          {telescope.apertureMm}mm · {formatFocalRatio(focus)} · {copy.fov} {formatFov(focus)}
        </p>
        {state.plateId === 'home' ? (
          <p>
            {telescope.schwarzschild
              .map((item) => `${item.k} ${item[lang]}`)
              .join(' · ')}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
