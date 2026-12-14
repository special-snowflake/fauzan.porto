'use client';

import Image from 'next/image';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

const MAX_TILT = 4; // degrees
const SPRING = { stiffness: 120, damping: 20, mass: 0.6 };

/**
 * Feature portrait with a gentle 3D pointer tilt (within +/-4deg). The tilt lives
 * in motion values, so pointer movement never re-renders React. Mouse and pen
 * only: finger drags are scrolling, not hovering. Off under reduced-motion.
 */
const TiltImage = ({ src, alt, priority = false }) => {
  const reduce = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), SPRING);
  const rotateY = useSpring(useMotionValue(0), SPRING);

  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    const b = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - b.left) / b.width;
    const py = (event.clientY - b.top) / b.height;
    rotateX.set((0.5 - py) * 2 * MAX_TILT);
    rotateY.set((px - 0.5) * 2 * MAX_TILT);
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      className="tilt-image"
      onPointerMove={reduce ? undefined : onMove}
      onPointerLeave={reduce ? undefined : onLeave}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
    >
      <Image
        src={src}
        fill
        sizes="(max-width: 768px) 100vw, 520px"
        alt={alt}
        className="cover-img"
        priority={priority}
      />
    </motion.div>
  );
};

export default TiltImage;
