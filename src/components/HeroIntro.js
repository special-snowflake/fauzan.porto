'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';

const EASE = [0.19, 1, 0.22, 1];

/**
 * Hero content: status chip, name (word-masked reveal), role, one-line summary,
 * two clear actions and the stack. Fades and drifts up as the hero scrolls away.
 */
const HeroIntro = ({ name, role, summary, cta }) => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1, ease: EASE, delay }
        };

  const [primary, secondary] = cta;

  return (
    <motion.div ref={ref} className="hero-intro" style={reduce ? undefined : { y, opacity }}>
      <h1 className="hero-name" aria-label={name}>
        {name.split(' ').map((word, i) => (
          <span key={word} className="hero-name__word" aria-hidden="true">
            <motion.span
              initial={reduce ? false : { y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.2 + i * 0.12 }}
            >
              {word}
              {i < name.split(' ').length - 1 ? ' ' : ''}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.p className="hero-role" {...rise(0.55)}>
        {role}
      </motion.p>
      <motion.p className="hero-summary" {...rise(0.65)}>
        {summary}
      </motion.p>

      <motion.div className="hero-actions" {...rise(0.8)}>
        <Link href={primary.href} className="hero-button hero-button--solid">
          {primary.label}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <Link href={secondary.href} className="hero-button hero-button--ghost">
          {secondary.label}
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default HeroIntro;
