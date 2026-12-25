import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Lightweight word-by-word entrance animation for the hero headline.
 * Uses pure GPU transform + opacity (no expensive animated blur filters).
 */
export default function BlurText({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
  stagger = 0.05,
  duration = 0.45,
  inView = false
}) {
  const reduced = useReducedMotion();
  const words = String(text).split(' ');

  return (
    <span className={className}>
      {words.map((word, idx) => {
        const animProps = reduced
          ? {
              initial: { opacity: 0 },
              animate: inView ? undefined : { opacity: 1 },
              whileInView: inView ? { opacity: 1 } : undefined
            }
          : {
              initial: { opacity: 0, y: 18 },
              animate: inView ? undefined : { opacity: 1, y: 0 },
              whileInView: inView ? { opacity: 1, y: 0 } : undefined
            };

        return (
          <motion.span
            key={`${word}-${idx}`}
            {...animProps}
            viewport={inView ? { once: true, amount: 0.2 } : undefined}
            transition={{
              duration: reduced ? 0.2 : duration,
              delay: delay + idx * stagger,
              ease: [0.22, 1, 0.36, 1]
            }}
            className={`inline-block will-change-[transform,opacity] ${wordClassName}`}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        );
      })}
    </span>
  );
}
