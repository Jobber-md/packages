import { Geist, Geist_Mono } from 'next/font/google';

/*
 * Geist and Geist Mono through next/font/google: the files are downloaded
 * at build time and served from our own server, so a visitor's browser never asks
 * Google for anything. Variable files, weights 100–900. Subsets: Latin, latin-ext for
 * Romanian (ș ț ă â î) and Cyrillic, which has ё and й; cyrillic-ext isn't needed for
 * ru. Not preloaded: `swap` paints the metric-matched fallback first.
 *
 * They set --font-geist-sans and --font-geist-mono, which the kit's tokens (tokens.css) read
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
