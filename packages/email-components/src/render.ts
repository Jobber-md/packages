import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/** What a letter renders to, as a mailer sends it: the subject and the two bodies. */
export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

/** Static HTML: React escapes every value, and there is nothing to hydrate. */
export function renderHtml(email: ReactElement): string {
  return `<!DOCTYPE html>${renderToStaticMarkup(email)}`;
}
