import { useEffect, useRef } from 'react';
import { useLenis } from '../../context/SmoothScrollContext';

/**
 * Page scroll progress hairline driven directly by Lenis progress.
 * Writes only `transform: scaleX()` on the compositor — no React re-renders,
 * no layout reads in the scroll path.
 */
export default function ScrollProgress() {
  const ref = useRef(null);
  const { subscribe, getProgress } = useLenis();

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    let last = -1;
    const apply = (progress) => {
      const value = Math.min(1, Math.max(0, progress || 0));
      if (Math.abs(value - last) < 0.0005) return;
      last = value;
      node.style.transform = `scaleX(${value.toFixed(4)})`;
    };
    node.style.transform = `scaleX(${getProgress().toFixed(4)})`;
    return subscribe((state) => apply(state.progress));
  }, [subscribe, getProgress]);

  return <div ref={ref} className="scroll-progress" aria-hidden="true" data-component="scroll-progress" />;
}
