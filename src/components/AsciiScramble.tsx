import { useCallback, useEffect, useRef } from 'react';
import type { ElementType, RefObject } from 'react';

/**
 * AsciiScramble — a restrained 220–320ms hover/focus glyph resolve.
 *
 * Strictly on-demand (never auto-runs on load), uses only calm punctuation /
 * geometric glyphs from one small alphabet, and leaves the real text as the
 * accessible name. Under `prefers-reduced-motion: reduce` it is a no-op.
 */

const GLYPHS = ['·', ':', '-', '=', '+', '/', '#'] as const;

type AsciiScrambleProps = {
  text: string;
  as?: ElementType;
  className?: string;
  duration?: number;
  /** Optional ancestor that triggers the resolve (e.g. the whole nav button or mission row). */
  triggerRef?: RefObject<HTMLElement | null>;
};

export default function AsciiScramble({
  text,
  as: Tag = 'span',
  className = '',
  duration = 260,
  triggerRef,
}: AsciiScrambleProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nodeRef = useRef<any>(null);
  const rafRef = useRef<number>(0);
  const seedRef = useRef<number>(0);

  // Keep the visible glyph box in sync when `text` changes (e.g. language
  // switch). The imperative writes in `run` detach React's text node, so the
  // new copy has to be written here explicitly instead of relying on render.
  useEffect(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (nodeRef.current) nodeRef.current.textContent = text;
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [text]);

  const run = useCallback(() => {
    const node = nodeRef.current;
    if (!node) return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      node.textContent = text;
      return;
    }
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);

    const chars = Array.from(text);
    const total = Math.max(140, Math.min(340, duration));
    const start = performance.now();
    seedRef.current += 1;
    const seed = seedRef.current;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      // Left-to-right resolve front: quick lift-off, soft landing.
      const resolved = Math.pow(t, 0.72) * chars.length;
      const tick = Math.floor((now - start) / 34);
      let out = '';
      for (let i = 0; i < chars.length; i += 1) {
        const ch = chars[i];
        if (ch === ' ') {
          out += ' ';
        } else if (i < resolved) {
          out += ch;
        } else {
          const idx =
            (i * 5 + tick * 3 + seed * 2 + (i % 2 === 0 ? 1 : 4)) % GLYPHS.length;
          out += GLYPHS[idx];
        }
      }
      node.textContent = out;
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        node.textContent = text;
        rafRef.current = 0;
      }
    };
    rafRef.current = window.requestAnimationFrame(frame);
  }, [text, duration]);

  // Prefer an ancestor trigger (whole row/button) when provided.
  useEffect(() => {
    if (!triggerRef) return undefined;
    const trigger = triggerRef.current;
    if (!trigger) return undefined;
    const onEnter = () => run();
    trigger.addEventListener('pointerenter', onEnter);
    trigger.addEventListener('focusin', onEnter);
    return () => {
      trigger.removeEventListener('pointerenter', onEnter);
      trigger.removeEventListener('focusin', onEnter);
    };
  }, [run, triggerRef]);

  return (
    <>
      <Tag
        ref={nodeRef}
        className={`scramble ${className}`.trim()}
        aria-hidden="true"
        onPointerEnter={triggerRef ? undefined : () => run()}
        onFocus={triggerRef ? undefined : () => run()}
      >
        {text}
      </Tag>
      <span className="sr-only">{text}</span>
    </>
  );
}
