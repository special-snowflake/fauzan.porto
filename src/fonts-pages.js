import { Geist, Geist_Mono } from 'next/font/google';

/**
 * Pages Router font definitions — deliberately a SEPARATE module from src/fonts.js.
 *
 * With Turbopack, a font module shared between the App Router and Pages Router
 * graphs gets its @font-face CSS emitted only once (into the App Router chunk),
 * so pages routes link a stylesheet with no @font-face and silently fall back to
 * a platform face. Keeping a distinct module per router graph makes each bundle
 * emit its own font CSS.
 *
 * Same families/weights as src/fonts.js — keep the two in sync.
 */

const sans = Geist({
  subsets: ['latin'],
  variable: '--font-sans-src',
  display: 'swap'
});

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono-src',
  display: 'swap'
});

export const fontVariables = `${sans.variable} ${mono.variable}`;
