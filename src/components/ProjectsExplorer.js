'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const EASE = [0.19, 1, 0.22, 1];
const ALL = 'all';

const ProjectCard = ({ project, number, ref }) => {
  const reduce = useReducedMotion();
  return (
    <motion.li
      ref={ref}
      className="work-card"
      // Stable key per project: cards that survive a filter slide to their new
      // slot (transform-only FLIP) instead of remounting and re-fetching.
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
      transition={{
        duration: 0.7,
        ease: EASE,
        delay: reduce ? 0 : ((number - 1) % 2) * 0.08,
        layout: { duration: 0.6, ease: EASE, delay: 0 }
      }}
    >
      <a href={project.link.url} target="_blank" rel="noopener noreferrer" className="work-card__link">
        <div className="work-card__media">
          <Image
            src={project.imagePath}
            fill
            sizes="(max-width: 768px) 100vw, 520px"
            alt=""
            className="work-card__img"
            onError={(event) => {
              event.target.src = '/assets/images/not-found.webp';
            }}
          />
          <p className="work-card__reveal" aria-hidden="true">
            {project.desc}
          </p>
          <span className="work-card__badge" aria-hidden="true">
            <ArrowUpRight size={20} />
          </span>
        </div>

        <div className="work-card__meta">
          <span className="work-card__num">{String(number).padStart(2, '0')}</span>
          <span>{(project.tag || []).slice(0, 3).join(' · ')}</span>
        </div>

        <h3 className="work-card__title">
          {project.projectName}
          <span className="sr-only"> (opens in a new tab)</span>
        </h3>
        <p className="work-card__desc">{project.desc}</p>
      </a>
    </motion.li>
  );
};

/** Filterable project index: tag chips on top, uniform two-column grid below. */
const ProjectsExplorer = ({ projects }) => {
  const [active, setActive] = useState(ALL);

  // Tags used by at least two projects make useful filters; one-offs would just be noise.
  const filters = useMemo(() => {
    const counts = {};
    projects.forEach((p) => (p.tag || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    return Object.entries(counts)
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 7)
      .map(([tag]) => tag);
  }, [projects]);

  const visible = projects.filter((p) => active === ALL || (p.tag || []).includes(active));

  return (
    <div>
      <div className="work-filters" role="group" aria-label="Filter projects by technology">
        {[ALL, ...filters].map((tag) => (
          <button
            key={tag}
            type="button"
            className="work-filter"
            aria-pressed={active === tag}
            onClick={() => setActive(tag)}
          >
            {tag === ALL ? 'All' : tag}
          </button>
        ))}
        <span className="work-filters__count" role="status" aria-live="polite">
          {visible.length} / {projects.length}
        </span>
      </div>

      <ul className="work-grid">
        <AnimatePresence mode="popLayout">
          {visible.map((project, i) => (
            <ProjectCard key={project.id} project={project} number={i + 1} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

export default ProjectsExplorer;
