'use client';

import { useEffect, useState } from 'react';

/**
 * Scroll cue — a thin line with a travelling highlight beside a mono "Scroll"
 * label. It tells you to move down and fades away once you have.
 */
const ScrollCue = () => {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const onScroll = () => setGone(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={`scroll-cue${gone ? ' scroll-cue--gone' : ''}`} aria-hidden="true">
      <span className="scroll-cue__line" />
      <span className="scroll-cue__label">Scroll</span>
    </div>
  );
};

export default ScrollCue;
