import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { STORAGE } from '../data/portfolio';
import { useLenis } from './SmoothScrollContext';

const ExperienceContext = createContext(null);

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function readCalibrated() {
  try {
    return window.sessionStorage.getItem(STORAGE.lens) === '1';
  } catch {
    return false;
  }
}

export function ExperienceProvider({ children }) {
  const { scrollToId } = useLenis();
  const [reduced] = useState(prefersReducedMotion);
  const [calibrated, setCalibrated] = useState(readCalibrated);
  // First visit (and no reduced-motion preference) starts inside the calibration gate.
  const [lensOpen, setLensOpen] = useState(() => !prefersReducedMotion() && !readCalibrated());
  // A visitor who skips the gate (or prefers reduced motion) starts optics-locked.
  const [focus, setFocus] = useState(() =>
    prefersReducedMotion() || readCalibrated() ? 1 : 0
  );
  // Observatory HUD is opt-in: OFF on first load so the page stays calm.
  const [telemetry, setTelemetry] = useState(false);

  const openLens = useCallback(() => {
    setFocus(0);
    setLensOpen(true);
  }, []);

  /** Called by LensGate after its exit animation has finished. */
  const completeLens = useCallback(() => {
    try {
      window.sessionStorage.setItem(STORAGE.lens, '1');
    } catch {
      /* private mode — the session simply reopens the lens next reload */
    }
    setCalibrated(true);
    setLensOpen(false);
    setFocus(1);
    // Wait one beat for the dialog lock to release and Lenis to restart.
    window.setTimeout(() => {
      scrollToId('home', { hash: false });
    }, 80);
  }, [scrollToId]);

  const value = useMemo(
    () => ({
      lensOpen,
      calibrated,
      focus,
      setFocus,
      telemetry,
      setTelemetry,
      openLens,
      completeLens,
      reduced,
    }),
    [lensOpen, calibrated, focus, telemetry, openLens, completeLens, reduced]
  );

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error('useExperience must be used inside ExperienceProvider');
  return ctx;
}
