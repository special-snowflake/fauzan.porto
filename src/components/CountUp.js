'use client';

import { useEffect, useRef } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';

/**
 * Counts a value like "7+" or "4+" up from 0. Server HTML carries the final value
 * (no hydration mismatch, no-JS safe); the count starts hidden, then fades in and
 * runs. The digits are written straight to the DOM node, so the 60fps tick never
 * re-renders React.
 */
const CountUp = ({ value, delay = 0.6, duration = 1.2 }) => {
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';
  const reduce = useReducedMotion();
  const digits = useRef(null);
  const animated = target !== null && !reduce;

  useEffect(() => {
    const node = digits.current;
    if (!animated || !node) return undefined;
    node.textContent = `0${suffix}`;
    const controls = animate(0, target, {
      duration,
      delay,
      ease: [0.19, 1, 0.22, 1],
      onUpdate: (latest) => {
        node.textContent = `${Math.round(latest)}${suffix}`;
      }
    });
    return () => controls.stop();
  }, [animated, target, suffix, delay, duration]);

  if (target === null) return <>{value}</>;

  return (
    <motion.span
      initial={animated ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: Math.max(delay - 0.2, 0) }}
      style={{ display: 'inline-block', fontVariantNumeric: 'tabular-nums' }}
    >
      <span ref={digits} aria-hidden="true">
        {target}
        {suffix}
      </span>
      <span className="sr-only">{value}</span>
    </motion.span>
  );
};

export default CountUp;
