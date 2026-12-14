'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const EASE_OUT = [0.19, 1, 0.22, 1];

// In "wait" mode the exit and enter run back to back, so the exit has to be
// quick: the old page leaves in 0.2s, the new one settles in over 0.6s.
const enter = { duration: 0.6, ease: EASE_OUT };
const exit = { duration: 0.2, ease: 'easeIn' };

const PageTransition = ({ children, routeKey = 'page' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={routeKey}
        className="page-shell"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: shouldReduceMotion ? { duration: 0 } : enter }}
        exit={shouldReduceMotion ? undefined : { opacity: 0, transition: exit }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default PageTransition;
