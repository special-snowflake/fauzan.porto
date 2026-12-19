'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { mapper } from '@/helpers/mapper';

/**
 * Top Navigation Bar — fixed transparent 64px header.
 * No background fill at the top: `mix-blend-mode: difference` (see .site-header)
 * keeps type legible over both the iridescent hero and the white editorial
 * sections. Past the top it becomes a frosted bar that hides on scroll down and
 * returns on scroll up (or whenever it holds keyboard focus).
 */
const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggleRef = useRef(null);
  const pathname = usePathname();
  const headerData = mapper('header');

  // Close the mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Frosted past the top; hide while scrolling down, return on scroll up.
  // Reads happen in the scroll event, writes bail out of React when unchanged.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 120);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // While the mobile menu is open: lock background scroll, close on Escape
  // (returning focus to the toggle) and close if the viewport grows to desktop.
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    const desktop = window.matchMedia('(min-width: 768px)');
    const onChange = (event) => event.matches && setIsOpen(false);

    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onChange);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onChange);
    };
  }, [isOpen]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header
        className={`site-header${scrolled || isOpen ? ' site-header--solid' : ''}${hidden && !isOpen ? ' site-header--hidden' : ''}`}
      >
        <div className="site-header__inner">
          <nav className="site-header__nav" aria-label="Primary">
            {headerData.navigation.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} />
            ))}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="site-header__toggle"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            <span className="site-header__bar" />
            <span className="site-header__bar" />
          </button>
        </div>
      </header>

      {/* Always mounted so aria-controls resolves and the open/close can animate;
          `inert` removes the closed menu from tab order and the a11y tree. */}
      <nav
        id="mobile-navigation"
        className={`mobile-nav${isOpen ? ' mobile-nav--open' : ''}`}
        aria-label="Mobile"
        inert={!isOpen}
      >
        {headerData.navigation.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            className="mobile-nav__link"
            style={{ '--i': i }}
            aria-current={pathname === item.href ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
};

const NavLink = ({ href, label }) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className="site-header__link"
      aria-current={isActive ? 'page' : undefined}
    >
      {label}
    </Link>
  );
};

export default Header;
