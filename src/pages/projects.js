import React from 'react';
import ProjectsExplorer from '@/components/ProjectsExplorer';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ContactBanner from '@/components/ContactBanner';
import PageShell from '@/components/PageShell';
import Reveal from '@/components/Reveal';
import { mapper, projectsInDisplayOrder } from '@/helpers/mapper';

const ProjectsPage = ({ projects }) => {
  return (
    <PageShell title="Projects">
      <Header />

      <main id="main">
        {/* ── SECTION HEADER ── */}
        <section className="surface-paper container-page" style={{ paddingTop: 'calc(64px + var(--spacing-68))' }}>
          <Reveal as="p" className="section-label">
            <span className="section-label__num">02</span>
            <span className="section-label__rule" aria-hidden="true" />
            <span>{projects.eyebrow}</span>
          </Reveal>

          <Reveal as="h1" delay={0.08} className="heading-whisper" style={{ marginTop: 'var(--spacing-40)', maxWidth: '16ch' }}>
            {projects.heading}
          </Reveal>

          <Reveal as="p" delay={0.16} className="body-muted" style={{ marginTop: 'var(--spacing-28)', maxWidth: '52ch' }}>
            {projects.desc}
          </Reveal>
        </section>

        {/* ── PROJECT INDEX — filter chips + two-column grid ── */}
        <section className="surface-paper container-page" style={{ paddingBlock: 'var(--spacing-48) var(--spacing-64)' }}>
          <ProjectsExplorer projects={projects.list} />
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
    </PageShell>
  );
};

export async function getStaticProps() {
  const projectData = mapper('projects');
  return {
    props: {
      // Same ordering helper the home page's featured rows use.
      projects: { ...projectData, list: projectsInDisplayOrder() }
    }
  };
}

export default ProjectsPage;
