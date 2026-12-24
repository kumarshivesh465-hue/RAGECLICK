import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Magic UI-style BlurFade: crisp blur-to-sharp entrance wrapper for headings,
 * pills, and section intros that respects prefers-reduced-motion.
 */
export default function BlurFade({
  children,
  className = '',
  delay = 0,
  duration = 0.55,
  yOffset = 20,
  inView = true,
  once = false
}) {
  const reduced = useReducedMotion();

  const initial = reduced
    ? { opacity: 0 }
    : { opacity: 0, y: yOffset, filter: 'blur(8px)' };

  const visible = reduced
    ? { opacity: 1 }
    : { opacity: 1, y: 0, filter: 'blur(0px)' };

  return (
    <motion.div
      initial={initial}
      animate={inView ? undefined : visible}
      whileInView={inView ? visible : undefined}
      viewport={inView ? { once, amount: 0.2 } : undefined}
      transition={{
        duration: reduced ? 0.2 : duration,
        delay,
        ease: [0.22, 1, 0.36, 1]
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
