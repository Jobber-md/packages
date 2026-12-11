'use client';

import { useEffect } from 'react';

/**
 * Scrolls to the heading the address names (`#pending`) once the document is on the page. The
 * page's body streams in under `<Suspense>` and takes its place by a script, after the browser
 * has looked for the heading and not found it, so a link to a heading would open at the top.
 * A page the reader has already scrolled is left where it is.
 */
export function DocHashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));

    if (id && window.scrollY === 0) {
      document.getElementById(id)?.scrollIntoView();
    }
  }, []);

  return null;
}
