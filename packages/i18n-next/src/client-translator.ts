import { createElement, Fragment } from 'react';
import type { ReactNode } from 'react';

import type { MessageKey } from '@jobber-space/i18n';
import { pageTexts } from '@jobber-space/i18n/page-translator';
import type { PageTranslator } from '@jobber-space/i18n/page-translator';

import { locales } from './locales-of-app.js';
import type { Locale } from './locales-of-app.js';

/*
 * The translator of client components (and of shared ones a server component renders):
 * `const t = useTranslations()`, then `t('test.builder.title')` with the whole key. It is
 * the engine's translator over the page's texts (`pageTexts`) with `t.rich`, a text
 * with tags as React nodes. `useTranslations()` (./client.ts, and ./client.react-server.ts
 * for a shared component a server component renders) gives it in the page's locale.
 */

type RichValue = string | number | readonly string[] | Date | ((chunks: ReactNode[]) => ReactNode);

export interface ClientTranslator extends PageTranslator {
  /** A text with tags: each tag a function of its chunks, `{ b: (chunks) => <b>{chunks}</b> }`. */
  rich<K extends MessageKey>(key: K, values: Record<string, RichValue>): ReactNode;
}

/** The page's texts, in the project's locales. */
const texts = /* @__PURE__ */ pageTexts<Locale>(locales);

const translators = new Map<Locale, ClientTranslator>();

/** The translator in `locale`, outside a component (a store, a hook's callback). */
export function clientTranslator(locale: Locale): ClientTranslator {
  let t = translators.get(locale);

  if (t) {
    return t;
  }

  const page = texts.translator(locale);
  const call = (keyOrMessage: string, values?: Record<string, unknown>) =>
    (page as (keyOrMessage: string, values?: Record<string, unknown>) => string)(
      keyOrMessage,
      values,
    );

  const methods = {
    has: page.has,
    find: page.find,
    text: page.text,
    rich: (key: string, values: Record<string, RichValue>): ReactNode => {
      const parts = texts.textParts(locale, key, values);

      return Array.isArray(parts)
        ? createElement(Fragment, null, ...(parts as ReactNode[]))
        : (parts as ReactNode);
    },
  };

  // The call takes any string at run time; its signature narrows it to the catalog's keys.
  t = Object.assign(call, methods) as unknown as ClientTranslator;
  translators.set(locale, t);

  return t;
}
