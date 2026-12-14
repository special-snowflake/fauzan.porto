'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

/** Pulls its child slightly toward the pointer. No-op on touch and reduced-motion. */
const Magnetic = ({ children, strength = 0.3, className }) => {
  const ref = useRef(null);
  // The element's resting box, measured once per hover. Measuring on every move
  // would read the already-displaced box and make the pull fight itself.
  const origin = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.5 });

  const onEnter = () => {
    const capable =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!capable || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    origin.current = {
      cx: rect.left + rect.width / 2 - x.get(),
      cy: rect.top + rect.height / 2 - y.get()
    };
  };

  const onMove = (event) => {
    if (!origin.current) return;
    x.set((event.clientX - origin.current.cx) * strength);
    y.set((event.clientY - origin.current.cy) * strength);
  };

  const onLeave = () => {
    origin.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: sx, y: sy, display: 'inline-block' }}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </motion.div>
  );
};

export default Magnetic;
