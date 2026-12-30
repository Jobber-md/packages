import { Courier_Prime, Geist, Geist_Mono } from 'next/font/google';

/*
 * Geist and Geist Mono through next/font/google: the files are downloaded
 * at build time and served from our own server, so a visitor's browser never asks
 * Google for anything. Variable files, weights 100–900. Subsets: Latin, latin-ext for
 * Romanian (ș ț ă â î) and Cyrillic, which has ё and й; cyrillic-ext isn't needed for
 * ru. Not preloaded: `swap` paints the metric-matched fallback first.
 *
 * They set --font-geist-sans and --font-geist-mono, which tokens.css reads
 * for `font-sans` and `font-mono`.
 */
export const geistSans = Geist({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--font-geist-sans',
  display: 'swap',
  preload: false,
});

export const geistMono = Geist_Mono({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--font-geist-mono',
  display: 'swap',
  preload: false,
});

/*
 * The retro theme's face (src/themes/retro.css): a Courier drawn for a screen, where the system's own
 * is too thin at a text's size. It has no Cyrillic, which falls to the system's. The browser asks for it only
 * where the theme is on.
 */
export const courierPrime = Courier_Prime({
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin', 'latin-ext'],
  variable: '--font-courier-prime',
  display: 'swap',
  preload: false,
});
