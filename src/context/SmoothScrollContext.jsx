import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';

const SmoothScrollContext = createContext(null);

const SCROLL_DURATION = 1.05;
const expoOut = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

function readReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function headerOffset() {
  const header = document.querySelector('.site-header');
  const h = header ? header.getBoundingClientRect().height : 72;
  return Math.round(h) + 4;
}

/**
 * SmoothScrollProvider — one Lenis instance, one rAF loop.
 *
 * - Studio inertia: lerp 0.085, smoothWheel, touchMultiplier 1.2, autoRaf off.
 * - Lock-counted stop()/start() so nested overlays (menu -> lens gate) resume
 *   correctly when the last overlay closes.
 * - `prefers-reduced-motion: reduce` destroys Lenis and falls back to native
 *   instant scroll; anchor jumps become instant too.
 * - Scroll subscribers receive { scroll, limit, progress, velocity, direction }
 *   so progress bars / micro-parallax can update GPU transforms without
 *   re-rendering React on every frame.
 */
export function SmoothScrollProvider({ children }) {
  const lenisRef = useRef(null);
  const rafRef = useRef(0);
  const lockCountRef = useRef(0);
  const pendingScrollRef = useRef(null);
  const listenersRef = useRef(new Set());
  const reducedRef = useRef(readReducedMotion());
  const [reducedMotion, setReducedMotion] = useState(readReducedMotion);

  const emit = useCallback(() => {
    const lenis = lenisRef.current;
    let snapshot;
    if (lenis) {
      const limit = Math.max(1, lenis.limit || 1);
      snapshot = {
        progress: Math.min(1, Math.max(0, (lenis.progress ?? lenis.scroll / limit) || 0)),
        scroll: lenis.scroll,
        limit,
        velocity: lenis.velocity || 0,
        direction: lenis.direction || 0,
      };
    } else {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scroll = window.scrollY || 0;
      snapshot = {
        progress: Math.min(1, Math.max(0, scroll / max)),
        scroll,
        limit: max,
        velocity: 0,
        direction: 0,
      };
    }
    listenersRef.current.forEach((listener) => {
      try {
        listener(snapshot);
      } catch {
        /* a listener must never stall scroll updates */
      }
    });
  }, []);

  // Keep in sync with live OS preference changes.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      reducedRef.current = mq.matches;
      setReducedMotion(mq.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    // Reduced motion (or no Lenis): native instant scrolling only.
    if (reducedMotion) {
      lenisRef.current = null;
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
      window.addEventListener('scroll', emit, { passive: true });
      window.addEventListener('resize', emit);
      emit();
      return () => {
        window.removeEventListener('scroll', emit);
        window.removeEventListener('resize', emit);
      };
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      touchMultiplier: 1.2,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    const onScroll = () => emit();
    lenis.on('scroll', onScroll);

    // An overlay may already be locked when the instance comes online.
    if (lockCountRef.current > 0) lenis.stop();

    const raf = (time) => {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    };
    rafRef.current = requestAnimationFrame(raf);
    emit();

    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      lenis.off('scroll', onScroll);
      lenis.destroy();
      if (lenisRef.current === lenis) lenisRef.current = null;
    };
  }, [reducedMotion, emit]);

  const lock = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      pendingScrollRef.current = null;
      lenisRef.current?.stop();
    }
  }, []);

  const unlock = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      const lenis = lenisRef.current;
      lenis?.start();
      // A navigation requested while the overlay was still exiting.
      const pending = pendingScrollRef.current;
      pendingScrollRef.current = null;
      if (lenis && pending) {
        lenis.scrollTo(pending.top, { duration: pending.duration, easing: expoOut });
      }
    }
  }, []);

  /**
   * Scroll to a section (or element) with sticky-header offset.
   * Works for both Lenis and reduced-motion native fallback.
   */
  const scrollTo = useCallback(
    (target, options = {}) => {
      const {
        offset = 0,
        duration = SCROLL_DURATION,
        updateHash = false,
        focus = false,
        force = false,
      } = options;
      let el = null;
      let id = null;
      if (typeof target === 'string') {
        id = target.replace(/^#/, '');
        el = id === 'top' ? document.body : document.getElementById(id);
      } else if (target instanceof Element) {
        el = target;
        id = target.id || null;
      }
      if (!el) return false;

      const lenis = lenisRef.current;
      const reduce = reducedRef.current || readReducedMotion();
      const top =
        el === document.body
          ? 0
          : el.getBoundingClientRect().top + window.scrollY - (headerOffset() + offset);
      const clamped = Math.max(0, top);
      if (lenis && !reduce) {
        const bounded = Math.min(lenis.limit || clamped, clamped);
        if (lenis.isStopped && !force) {
          // Overlay still exiting — remember the jump and run it on unlock().
          pendingScrollRef.current = { top: bounded, duration };
        } else {
          lenis.scrollTo(bounded, { duration, easing: expoOut, force });
        }
      } else {
        window.scrollTo({ top: clamped, behavior: 'auto' });
      }

      if (focus && el !== document.body) {
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
      if (updateHash && id && window.history?.replaceState) {
        window.history.replaceState(null, '', `#${id}`);
      }
      return true;
    },
    []
  );

  const scrollToId = useCallback(
    (id, options) => scrollTo(id, { updateHash: true, ...options }),
    [scrollTo]
  );

  // One global interceptor: every same-page hash anchor routes through Lenis.
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('#') || href.length < 2) return;
      const id = decodeURIComponent(href.slice(1));
      const el = document.getElementById(id);
      if (!el) return;
      event.preventDefault();
      scrollToId(id);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [scrollToId]);

  const subscribe = useCallback((listener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const value = useMemo(
    () => ({
      lock,
      unlock,
      scrollTo,
      scrollToId,
      subscribe,
      getVelocity: () => lenisRef.current?.velocity || 0,
      getProgress: () => {
        const lenis = lenisRef.current;
        if (lenis) return lenis.progress || 0;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        return Math.min(1, Math.max(0, (window.scrollY || 0) / max));
      },
      reducedMotion,
    }),
    [lock, unlock, scrollTo, scrollToId, subscribe, reducedMotion]
  );

  return (
    <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
  );
}

export function useLenis() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error('useLenis must be used inside SmoothScrollProvider');
  return ctx;
}
