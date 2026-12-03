import type { EmailLogo } from './components/logo.js';
import type { RenderedEmail } from './render.js';

/*
 * For a project's own preview of its letters, in development: a page of all of them, and test
 * logos of any shape. Plain strings: how they're served (node:http, a route) is the project's.
 */

/**
 * A test logo: a frame with its diagonals and a circle, so a stretched one shows. A picture in
 * a `data:` URL, for a browser: mail clients show none.
 */
export function testLogo(width: number, height: number): EmailLogo {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="#f1f3f5" stroke="#64748b" stroke-width="4"/>
<path d="M0 0L${width} ${height}M${width} 0L0 ${height}" stroke="#64748b" stroke-width="2"/>
<circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) / 3}" fill="none" stroke="#15171a" stroke-width="4"/>
</svg>`;

  return { url: `data:image/svg+xml,${encodeURIComponent(svg)}`, width, height };
}

/** One letter, in every variant to see side by side: its languages, say. */
export interface PreviewLetter {
  name: string;
  variants: readonly { name: string; email: RenderedEmail }[];
}

export interface PreviewPageOptions {
  title?: string;
  /** Links over the letters: the same page with another logo, theme or recipient. */
  links?: readonly { name: string; href: string }[];
}

function escape(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** A page of letters: each one's HTML in a frame of its own, as a mail client gets it, and its text. */
export function previewPage(
  letters: readonly PreviewLetter[],
  { title = 'Emails', links = [] }: PreviewPageOptions = {},
): string {
  const sections = letters.map((letter) => {
    const articles = letter.variants.map(
      ({ name, email }) => `<article>
        <h3>${escape(name)}: ${escape(email.subject)}</h3>
        <iframe title="${escape(`${letter.name}, ${name}`)}" sandbox="allow-popups" srcdoc="${escape(email.html)}"></iframe>
        <pre>${escape(email.text)}</pre>
      </article>`,
    );

    return `<section><h2>${escape(letter.name)}</h2><div class="grid">${articles.join('')}</div></section>`;
  });

  const nav = links.map(({ name, href }) => `<a href="${escape(href)}">${escape(name)}</a>`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escape(title)}</title>
  <style>
    body { margin: 0; padding: 32px 16px; font: 14px/1.5 system-ui, sans-serif; }
    .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); }
    iframe { width: 100%; height: 640px; border: 1px solid; border-radius: 8px; }
    pre { white-space: pre-wrap; font-size: 12px; }
  </style>
</head>
<body>
  <h1>${escape(title)}</h1>
  ${nav.length > 0 ? `<nav>${nav.join(' · ')}</nav>` : ''}
  ${sections.join('')}
</body>
</html>`;
}
