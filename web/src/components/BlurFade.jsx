import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Pure GPU-composited entrance wrapper (transform + opacity only — zero
 * filter:blur() rasterization cost during scroll).
 */
export default function BlurFade({
  children,
  className = '',
  delay = 0,
  duration = 0.45,
  yOffset = 22,
  inView = true,
  once = false
}) {
  const reduced = useReducedMotion();

  const initial = reduced ? { opacity: 0 } : { opacity: 0, y: yOffset };
  const visible = reduced ? { opacity: 1 } : { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={initial}
      animate={inView ? undefined : visible}
      whileInView={inView ? visible : undefined}
      viewport={inView ? { once, amount: 0.15 } : undefined}
      transition={{
        duration: reduced ? 0.2 : duration,
        delay,
        ease: [0.22, 1, 0.36, 1]
      }}
      style={{ willChange: 'transform, opacity' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
