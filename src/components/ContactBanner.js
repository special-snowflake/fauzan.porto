'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const VIDEO_SRC = '/assets/video.mp4';

/**
 * ContactBanner — dark "get in touch" section over a looping video.
 *
 * The video only loads when the banner is about to come into view, plays only
 * while it is on screen, and never autoplays under reduced-motion (a still frame
 * is shown instead).
 */
const ContactBanner = ({ heading, description, buttonLabel, href, external = false }) => {
  const ref = useRef(null);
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
    <span className="contact-banner__button">
      {buttonLabel}
      <ArrowUpRight size={18} aria-hidden="true" />
    </span>
  );

  return (
    <div className="contact-banner__wrap">
      <section ref={ref} className="contact-banner on-dark">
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
            {external ? (
              <a href={href} className="contact-banner__link">
                {button}
              </a>
            ) : (
              <Link href={href} className="contact-banner__link">
                {button}
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactBanner;
