import Link from 'next/link';
import { mapper } from '@/helpers/mapper';

/**
 * Footer — minimal dark bar. Sits under the ContactBanner (which fades to black),
 * so the page closes on obsidian. Links and copyright come from data.json.
 */
const Footer = () => {
  const footerData = mapper('footer');
  const contactsData = mapper('contacts');
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer-dark on-dark">
      <div className="container-page site-footer-dark__inner">
        <p className="caption site-footer-dark__copy">
          &copy; {year} {footerData.copyrightText}
        </p>

        <nav aria-label="Footer" className="site-footer-dark__links">
          {footerData.quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="link-plain">
              {link.label}
            </Link>
          ))}
          {contactsData.map((contact) => (
            <a key={contact.type} href={contact.url} target="_blank" rel="noopener noreferrer" className="link-plain">
              {contact.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
