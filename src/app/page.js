import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ContactBanner from '@/components/ContactBanner';
import Magnetic from '@/components/Magnetic';
import ProjectStack from '@/components/ProjectStack';
import IridescentBackdrop from '@/components/IridescentBackdrop';
import ScrollCue from '@/components/ScrollCue';
import CountUp from '@/components/CountUp';
import HeroIntro from '@/components/HeroIntro';
import Reveal from '@/components/Reveal';
import TiltImage from '@/components/TiltImage';
import { mapper, projectsInDisplayOrder } from '@/helpers/mapper';

const data = mapper('dashboard');
const projects = mapper('projects');

const FEATURED_COUNT = 3;

// Share the /projects ordering: data read bottom-to-top, so the newest work leads.
const featured = projectsInDisplayOrder().slice(0, FEATURED_COUNT);

const Home = () => {
  return (
    <>
      <Header />

      <main id="main">
        {/* ── HERO — one monumental phrase over the iridescent media ── */}
        <section className="on-dark hero-viewport">
          <IridescentBackdrop />

          <div className="container-page" style={{ position: 'relative', zIndex: 1 }}>
            <HeroIntro
              name={data.name}
              role={data.role}
              summary={data.heroSummary}
              cta={data.cta}
            />
          </div>

          <dl className="hero-stats">
            {data.stats.map((stat) => (
              <div key={stat.label} className="hero-stats__item">
                <dt className="hero-stats__label">{stat.label}</dt>
                <dd className="hero-stats__value">
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>

          <ScrollCue />
        </section>

        {/* ── ABOUT — numbered label + one clear statement ── */}
        <section className="surface-paper container-page section-gap-lg">
          <Reveal as="p" className="section-label">
            <span className="section-label__num">01</span>
            <span className="section-label__rule" aria-hidden="true" />
            <span>{data.aboutLabel}</span>
          </Reveal>

          <Reveal as="h2" delay={0.08} className="heading-whisper" style={{ marginTop: 'var(--spacing-40)', maxWidth: '20ch' }}>
            {data.aboutStatement}
          </Reveal>
        </section>

        {/* ── ADJACENT BANDS — portrait left, statement right ── */}
        <section className="surface-paper container-page section-gap">
          <div
            style={{
              display: 'grid',
              gap: 'var(--section-gap)',
              alignItems: 'center',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))'
            }}
          >
            <TiltImage src={data.imageLeft} alt={data.name} priority />

            <Reveal delay={0.1}>
              <h2 className="heading-accent">{data.headline}</h2>

              <p className="body-copy" style={{ marginTop: 'var(--spacing-28)', maxWidth: '48ch' }}>
                {data.extendedBio}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--element-gap)', marginTop: 'var(--spacing-40)' }}>
                {data.cta.map((button) => (
                  <Magnetic key={button.href}>
                    <Link href={button.href} className="pill-ghost">
                      {button.label}
                    </Link>
                  </Magnetic>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── SELECTED WORK — single-column list rows ── */}
        <section className="surface-paper container-page section-gap-lg">
          <Reveal as="p" className="section-label">
            <span className="section-label__num">02</span>
            <span className="section-label__rule" aria-hidden="true" />
            <span>{projects.eyebrow}</span>
          </Reveal>

          <Reveal as="h2" delay={0.08} className="heading-whisper" style={{ marginTop: 'var(--spacing-40)' }}>
            {projects.heading}
          </Reveal>

          <div style={{ marginTop: 'var(--spacing-64)' }}>
            <ProjectStack projects={featured} />
          </div>

          <div style={{ marginTop: 'var(--spacing-64)' }}>
            <Magnetic>
              <Link href="/projects" className="pill-ghost">
                {projects.viewAllLabel}
                {` (${projects.list.length})`}
              </Link>
            </Magnetic>
          </div>
        </section>

        {/* ── CLOSING STATEMENT — video contact banner ── */}
        <ContactBanner
          heading={projects.cta.heading}
          description={projects.cta.description}
          buttonLabel={projects.cta.buttonLabel}
          href={projects.cta.buttonHref}
        />
      </main>

      <Footer />
    </>
  );
};

export default Home;
