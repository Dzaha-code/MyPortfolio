import { motion, useReducedMotion } from 'framer-motion';

/**
 * Editorial masked reveal: bottom-up clip-path wipe paired with a small
 * upward settle on the house easing curve. When reduced motion is requested
 * the element renders as a plain tag with no animation at all.
 */
export default function Reveal({ as = 'div', children, className, delay = 0, y = 24, ...rest }) {
  const reduce = useReducedMotion();
  if (reduce) {
    const Tag = as;
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }
  const MotionTag = motion[as] || motion.div;
  return (
    <MotionTag
      className={className}
      initial={{ clipPath: 'inset(0 0 100% 0)', y, opacity: 0 }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
