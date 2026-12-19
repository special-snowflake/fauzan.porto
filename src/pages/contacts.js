import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ContactBanner from '@/components/ContactBanner';
import PageShell from '@/components/PageShell';
import ContactList from '@/components/ContactList';
import Reveal from '@/components/Reveal';
import { mapper } from '@/helpers/mapper';

const ContactPage = ({ contacts, contactsPageData }) => {
  const emailContact = contacts.find((contact) => contact.type === 'email');
  const emailHref = emailContact ? emailContact.url : 'mailto:ahmadfauzan.dev@gmail.com';

  return (
    <PageShell title="Contact">
      <Header />

      <main id="main">
        {/* ── SECTION HEADER ── */}
        <section className="surface-paper container-page" style={{ paddingTop: 'calc(64px + var(--spacing-68))' }}>
          <Reveal as="p" className="section-label">
            <span className="section-label__num">03</span>
            <span className="section-label__rule" aria-hidden="true" />
            <span>{contactsPageData.badge}</span>
          </Reveal>

          <Reveal as="h1" delay={0.08} className="heading-whisper" style={{ marginTop: 'var(--spacing-40)', maxWidth: '16ch' }}>
            {contactsPageData.heading}
          </Reveal>

          <Reveal as="p" delay={0.16} className="body-muted" style={{ marginTop: 'var(--spacing-28)', maxWidth: '52ch' }}>
            {contactsPageData.description}
          </Reveal>
        </section>

        {/* ── CONTACT LIST ── */}
        <section className="surface-paper container-page" style={{ paddingBlock: 'var(--spacing-64)' }}>
          <ContactList contacts={contacts} />
        </section>

        {/* ── EMAIL — video contact banner ── */}
        <ContactBanner
          heading={contactsPageData.emailHeading}
          description={contactsPageData.emailDescription}
          buttonLabel={contactsPageData.emailButtonLabel}
          href={emailHref}
          external
        />
      </main>

      <Footer />
    </PageShell>
  );
};

export async function getStaticProps() {
  const contacts = mapper('contacts');
  const contactsPageData = mapper('contactsPage');

  return {
    props: {
      contacts,
      contactsPageData
    }
  };
}

export default ContactPage;
