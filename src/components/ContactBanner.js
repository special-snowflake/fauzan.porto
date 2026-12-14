'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Magnetic from '@/components/Magnetic';
import { ArrowUpRight } from 'lucide-react';

const VIDEO_SRC = '/assets/video.mp4';

/**
 * ContactBanner — dark "get in touch" section over a looping video.
 * Rises over the white page like a curtain: the top corners start rounded and
 * flatten as it reaches the top of the viewport (reduced-motion: static, see CSS).
 *
 * The video only loads when the banner is about to come into view, plays only
 * while it is on screen, and never autoplays under reduced-motion (a still frame
 * is shown instead).
 */
const ContactBanner = ({ heading, description, buttonLabel, href, external = false }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const radius = useTransform(scrollYProgress, [0, 1], [72, 0]);
  const reduce = useReducedMotion();

  const videoRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loaded) return;
    if (inView && !reduce) video.play().catch(() => {});
    else video.pause();
  }, [loaded, inView, reduce]);

  const button = (
    <span className="contact-banner__button liquid-glass-strong">
      {buttonLabel}
      <ArrowUpRight size={18} aria-hidden="true" />
    </span>
  );

  return (
    <div className="contact-banner__wrap">
      <motion.section
        ref={ref}
        style={{ borderTopLeftRadius: radius, borderTopRightRadius: radius }}
        className="contact-banner on-dark"
      >
        <video
          ref={videoRef}
          // #t=0.001 makes browsers paint a first frame without autoplaying
          src={loaded ? `${VIDEO_SRC}#t=0.001` : undefined}
          preload="none"
          loop
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          className="contact-banner__video"
        />
        <div className="contact-banner__shade" />

        <div className="container-page contact-banner__content">
          <h2 className="heading-anchor" style={{ maxWidth: '18ch' }}>
            {heading}
          </h2>
          <p className="body-muted contact-banner__desc">{description}</p>
          <div style={{ marginTop: 'var(--spacing-40)' }}>
            <Magnetic>
              {external ? (
                <a href={href} className="contact-banner__link">
                  {button}
                </a>
              ) : (
                <Link href={href} className="contact-banner__link">
                  {button}
                </Link>
              )}
            </Magnetic>
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default ContactBanner;
