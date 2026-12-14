import { Geist, Geist_Mono } from 'next/font/google';

/**
 * Shared next/font definitions.
 *
 * This project runs a hybrid router (App Router for "/", Pages Router for
 * /projects and /contacts). Each router has its own document root, so the font
 * loaders must be imported by BOTH roots — otherwise the faces are emitted only
 * for the App Router bundle and the Pages Router routes silently fall back to a
 * system face (Noto Sans).
 *
 * Geist (sleek, technical sans) for headings and body; Geist Mono for small labels.
 */

export const sans = Geist({
  subsets: ['latin'],
  variable: '--font-sans-src',
  display: 'swap'
});

export const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono-src',
  display: 'swap'
});

export const fontVariables = `${sans.variable} ${mono.variable}`;
