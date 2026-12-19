'use client';

import { motion, useReducedMotion } from 'motion/react';

const EASE = [0.19, 1, 0.22, 1];

/**
 * Scroll-reveal wrapper: fades and lifts its children into place once, the first
 * time they near the viewport. Only opacity + transform animate. Use `delay` to
 * sequence siblings; renders static content under reduced-motion.
 */
const Reveal = ({ children, as = 'div', delay = 0, y = 16, className, style }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;

  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
