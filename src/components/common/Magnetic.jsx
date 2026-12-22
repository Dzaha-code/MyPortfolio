import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Subtle magnetic proximity for primary calls to action. Pointer-only,
 * disabled under reduced motion, and always resets on leave/blur.
 */
export default function Magnetic({ children, strength = 7, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const handleMove = (event) => {
    if (reduce || !ref.current || event.pointerType === 'touch') return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * strength * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * strength * 2;
    ref.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  };

  const handleLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`.trim()}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerCancel={handleLeave}
    >
      {children}
    </span>
  );
}
