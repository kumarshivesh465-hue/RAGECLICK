import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * React Bits-style BlurText: splits text into words and animates each word
 * from blurred/offset to crisp & sharp while respecting prefers-reduced-motion.
 */
export default function BlurText({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
  stagger = 0.06,
  duration = 0.55,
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
              initial: { opacity: 0, filter: 'blur(10px)', y: 18 },
              animate: inView ? undefined : { opacity: 1, filter: 'blur(0px)', y: 0 },
              whileInView: inView ? { opacity: 1, filter: 'blur(0px)', y: 0 } : undefined
            };

        return (
          <motion.span
            key={`${word}-${idx}`}
            {...animProps}
            viewport={inView ? { once: false, amount: 0.25 } : undefined}
            transition={{
              duration: reduced ? 0.25 : duration,
              delay: delay + idx * stagger,
              ease: [0.22, 1, 0.36, 1]
            }}
            className={`inline-block will-change-[transform,opacity,filter] ${wordClassName}`}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        );
      })}
    </span>
  );
}
