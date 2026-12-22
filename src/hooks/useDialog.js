import { useEffect } from 'react';
import { useLenis } from '../context/SmoothScrollContext';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Modal behaviour shared by the fullscreen menu and the case-study drawer:
 * initial focus, Tab trap, Escape close, body scroll lock, focus restoration.
 */
export function useDialog(open, onClose, panelRef, triggerRef) {
  const { lock, unlock } = useLenis();

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;

    const previousFocus =
      (triggerRef && triggerRef.current) || document.activeElement || null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Pause Lenis inertia (reference-counted so nested overlays resume cleanly).
    lock();

    const getItems = () =>
      Array.from(panel.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0 && el.getAttribute('aria-hidden') !== 'true'
      );

    const target = panel.querySelector('[data-autofocus]') || getItems()[0] || panel;
    const raf = window.requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getItems();
      if (items.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      unlock();
      if (previousFocus && typeof previousFocus.focus === 'function') {
        window.requestAnimationFrame(() => previousFocus.focus({ preventScroll: true }));
      }
    };
  }, [open, onClose, panelRef, triggerRef, lock, unlock]);
}
