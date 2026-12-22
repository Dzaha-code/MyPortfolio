import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useExperience } from '../../context/ExperienceContext';
import { useDialog } from '../../hooks/useDialog';
import { lensCopy } from '../../data/portfolio';
import { snapFocus } from '../../utils/optics';
import {
  disableAmbient,
  enableAmbient,
  playFocusTick,
  playLockChime,
} from '../../audio/spaceAudio';
import LensStarfield from './LensStarfield';
import FocusRuler from './FocusRuler';

const LOCK_THRESHOLD = 0.995;

export default function LensGate() {
  const { lang } = useLanguage();
  const { focus, setFocus, completeLens } = useExperience();
  const copy = lensCopy[lang];
  const reduce = useReducedMotion();

  const panelRef = useRef(null);
  const focusRef = useRef(focus);
  const exitingRef = useRef(false);
  const tickRef = useRef(0);
  const chimeRef = useRef(false);
  const [exiting, setExiting] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [audioBusy, setAudioBusy] = useState(false);
  const [phase, setPhase] = useState('start');

  focusRef.current = focus;
  const locked = focus >= LOCK_THRESHOLD;

  // ------------------------------------------------------------ exit
  const beginExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    disableAmbient();
    window.setTimeout(() => completeLens(), reduce ? 140 : 760);
  }, [completeLens, reduce]);

  // Focus trap, Escape = skip calibration, body scroll lock, focus restore.
  useDialog(true, beginExit, panelRef, null);

  // The fullscreen menu exits with an animation and restores focus to its
  // trigger afterwards. When the lens is opened from that menu, reclaim focus
  // once the menu has finished closing so the dialog never loses its trap.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const active = document.activeElement;
      if (!active || !panel.contains(active)) {
        const target = panel.querySelector('[data-autofocus]') || panel;
        target.focus({ preventScroll: true });
      }
    }, 460);
    return () => window.clearTimeout(timer);
  }, []);

  // ------------------------------------------------------------ phase copy
  useEffect(() => {
    const next = locked ? 'locked' : focus >= 0.3 ? 'zoom' : 'start';
    setPhase((prev) => (prev === next ? prev : next));
  }, [focus, locked]);

  // ------------------------------------------------------------ wheel to focus / enter
  useEffect(() => {
    const onWheel = (event) => {
      event.preventDefault();
      if (exitingRef.current) return;
      const current = focusRef.current;
      if (current >= LOCK_THRESHOLD && event.deltaY > 2) {
        beginExit();
        return;
      }
      const dominant =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const step = Math.max(-0.16, Math.min(0.16, dominant * 0.0009));
      setFocus(snapFocus(current + step));
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [beginExit, setFocus]);

  // ------------------------------------------------------------ audio
  useEffect(() => {
    if (locked && !chimeRef.current) {
      chimeRef.current = true;
      if (audioOn) playLockChime();
    }
    if (!locked) chimeRef.current = false;
  }, [locked, audioOn]);

  useEffect(() => {
    if (!audioOn) return;
    const distance = Math.abs(focus - tickRef.current);
    tickRef.current = focus;
    if (distance >= 0.03) playFocusTick(locked ? 1 : 0.75);
  }, [focus, audioOn, locked]);

  useEffect(
    () => () => {
      disableAmbient();
    },
    []
  );

  const toggleAudio = async () => {
    if (audioBusy) return;
    setAudioBusy(true);
    if (audioOn) {
      disableAmbient();
      setAudioOn(false);
    } else {
      const ok = await enableAmbient();
      setAudioOn(ok);
      if (ok) playFocusTick(1);
    }
    setAudioBusy(false);
  };

  // ------------------------------------------------------------ derived display
  const hintText = locked
    ? copy.hints.locked
    : focus >= 0.3
      ? copy.hints.zoom
      : copy.hints.start;

  const reticleScale = 1 - 0.38 * focus;

  return (
    <div
      ref={panelRef}
      className={`lens ${exiting ? 'is-leaving' : ''} ${locked ? 'is-locked' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lens-title"
      aria-describedby="lens-hint"
      tabIndex={-1}
      data-component="lens-gate"
    >
      <LensStarfield progress={focus} />

      {/* fixed film grain + vignette */}
      <div className="lens__grain" aria-hidden="true" />
      <div className="lens__vignette" aria-hidden="true" />

      {/* four faint registration crosses — no heavy corners */}
      <span className="lens__plus lens__plus--tl" aria-hidden="true">+</span>
      <span className="lens__plus lens__plus--tr" aria-hidden="true">+</span>
      <span className="lens__plus lens__plus--bl" aria-hidden="true">+</span>
      <span className="lens__plus lens__plus--br" aria-hidden="true">+</span>

      <header className="lens__top">
        <span className="mono lens__plate-tag">{copy.plateTag}</span>
        <button
          type="button"
          className="lens__audio mono"
          aria-pressed={audioOn}
          aria-label={copy.audioAria}
          onClick={toggleAudio}
          disabled={audioBusy}
        >
          <span className={`lens__audio-bars ${audioOn ? 'is-on' : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          [ {audioOn ? copy.audioOn : copy.audioOff} ]
        </button>
      </header>

      <section className="lens__center" aria-label={copy.subtitle}>
        <div
          className="lens__reticle"
          aria-hidden="true"
          style={{ transform: `scale(${reticleScale}) rotate(${(1 - focus) * 45}deg)` }}
        >
          <svg viewBox="0 0 220 220" fill="none">
            <circle
              cx="110"
              cy="110"
              r="94"
              stroke="rgba(242,240,236,0.26)"
              strokeWidth="1"
              strokeDasharray="1 8"
            />
            <circle cx="110" cy="110" r="62" stroke="rgba(242,240,236,0.6)" strokeWidth="1" />
            <circle cx="110" cy="110" r="2.6" fill="#f2f0ec" />
            <path
              d="M110 4V38M110 182V216M4 110H38M182 110H216"
              stroke="rgba(242,240,236,0.5)"
              strokeWidth="1"
            />
            <path
              d="M110 62V72M110 148V158M62 110H72M148 110H158"
              stroke="rgba(242,240,236,0.42)"
              strokeWidth="1"
            />
          </svg>
        </div>

        <h1 id="lens-title" className="lens__title">
          {copy.title}
        </h1>
        <p id="lens-hint" className="lens__hint" role="status" aria-live="polite">
          <span key={phase} className="lens__hint-text">
            {hintText}
          </span>
        </p>
        {locked ? (
          <button type="button" className="btn btn--solid btn--sm lens__enter" onClick={beginExit}>
            {copy.enter}
            <ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : null}
      </section>

      <footer className="lens__foot">
        <FocusRuler value={focus} onChange={setFocus} locked={locked} labels={copy} />
      </footer>

      <button type="button" className="mono lens__skip" onClick={beginExit}>
        {copy.skip}
        <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}
