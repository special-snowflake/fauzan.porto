'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

/**
 * One sticky card. The wrapper scrolls normally; the card pins near the top and
 * the next card slides up over it from below. While covered, it eases back
 * (scale + dim) so the stack reads as depth. Plain page scroll — nothing hijacked.
 */
const StackCard = ({ project, index, total, stacking }) => {
  const reduce = useReducedMotion();
  const gapRef = useRef(null);
  const last = index === total - 1;
  // Progress of the NEXT card rising over this one (0 = it appears at the bottom
  // edge, 1 = it has reached its pin position). The gap below this card ends where
  // the next card begins, so its bottom edge tracks the next card's top edge.
  const { scrollYProgress } = useScroll({ target: gapRef, offset: ['end end', 'end 110px'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.35]);
  const num = String(index + 1).padStart(2, '0');

  return (
    <>
      <motion.article
        className="stack-card"
        style={{ top: `calc(86px + ${index * 18}px)`, scale: reduce || last || !stacking ? 1 : scale }}
      >
        <a
          href={project.link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="stack-card__link"
        >
          <div className="stack-card__media">
            <Image
              src={project.imagePath}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              alt=""
              className="stack-card__img"
              onError={(event) => {
                event.target.src = '/assets/images/not-found.webp';
              }}
            />
          </div>

          <div className="stack-card__body">
            <div className="stack-card__meta">
              <span className="stack-card__num">{num}</span>
              <span>/ {String(total).padStart(2, '0')}</span>
            </div>

            <div>
              <h3 className="stack-card__title">
                {project.projectName}
                <span className="sr-only"> (opens in a new tab)</span>
              </h3>
              <p className="stack-card__desc">{project.desc}</p>
            </div>

            <div className="stack-card__foot">
              {Array.isArray(project.tag) && (
                <ul className="tag-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {project.tag.slice(0, 4).map((tag) => (
                    <li key={tag} className="tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
              <span className="stack-card__cta">
                View project <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </div>
          </div>
        </a>
        {!reduce && !last && stacking && <motion.span className="stack-card__shade" style={{ opacity: dim }} />}
      </motion.article>
      <div ref={gapRef} className={`stack-gap${last ? ' stack-gap--last' : ''}`} aria-hidden="true" />
    </>
  );
};

// Same breakpoint as the pinned layout in globals.css (.stack-card sticky).
const STACK_QUERY = '(min-width: 900px) and (min-height: 640px)';

const ProjectStack = ({ projects }) => {
  const [stacking, setStacking] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(STACK_QUERY);
    const update = () => setStacking(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <div className="stack">
      {projects.map((project, index) => (
        <StackCard key={project.id} project={project} index={index} total={projects.length} stacking={stacking} />
      ))}
    </div>
  );
};

export default ProjectStack;
