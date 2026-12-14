'use client';

import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const EASE = [0.19, 1, 0.22, 1];

// Show the handle / address, not the whole URL.
const handleFor = (contact) => {
  if (contact.type === 'email') return contact.url.replace(/^mailto:/, '');
  try {
    const { pathname } = new URL(contact.url);
    return `/${pathname.split('/').filter(Boolean).pop() || ''}`;
  } catch {
    return contact.url;
  }
};

/** Large editorial rows: number, name, handle, arrow. Rows reveal in sequence. */
const ContactList = ({ contacts }) => {
  const reduce = useReducedMotion();

  return (
    <ul className="contact-list">
      {contacts.map((contact, i) => {
        const external = contact.type !== 'email';
        return (
          <motion.li
            key={contact.type}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
          >
            <a
              href={contact.url}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="contact-item"
            >
              <span className="contact-item__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="contact-item__name">
                {contact.label}
                {external && <span className="sr-only"> (opens in a new tab)</span>}
              </span>
              <span className="contact-item__handle">{handleFor(contact)}</span>
              <span className="contact-item__arrow" aria-hidden="true">
                <ArrowUpRight size={22} />
              </span>
            </a>
          </motion.li>
        );
      })}
    </ul>
  );
};

export default ContactList;
