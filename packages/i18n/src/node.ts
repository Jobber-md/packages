import { AsyncLocalStorage } from 'node:async_hooks';

import type { CreateTranslator, Translator } from './translator.js';

/*
 * A locale per request on a Node server. `setMessageResolver` is one function for the whole
 * process, and a server answers requests in several languages at once: the resolver this entry
 * makes asks which request it runs for, through AsyncLocalStorage, and writes the message in that
 * request's language. `node:async_hooks` stays in this entry alone, so a page never pulls it.
 */

const requestLocale = new AsyncLocalStorage<string>();

/**
 * Runs `fn` with `locale` as the current one, through every `await` and callback it starts:
 * a request handler wraps its work in it. A nested call wins inside itself; the outer locale
 * comes back after it. `locale` is one of the app's, as `preferredLocale(…) ?? defaultLocale` gives.
 */
export function withLocale<T>(locale: string, fn: () => T): T {
  return requestLocale.run(locale, fn);
}

/** The locale of the `withLocale` this code runs in, or `undefined` outside any. */
export function currentLocale(): string | undefined {
  return requestLocale.getStore();
}

/**
 * A resolver for `setMessageResolver` that writes a message made by `m()` in the current locale:
 * `setMessageResolver(fromCurrentLocale(translatorFor(catalogs)))`, once as the server starts.
 * Outside any `withLocale` the message stays its key and values, as with no resolver at all,
 * never a language guessed for it. A key the catalog lacks stays as it is too.
 */
export function fromCurrentLocale<Locale extends string>(
  createTranslator: CreateTranslator<Locale>,
): (descriptor: string) => string {
  // One translator per locale for the process: making it flattens nothing twice, but zod may
  // write many messages per request.
  const translators = new Map<string, Translator>();

  return (descriptor) => {
    const locale = currentLocale();

    if (locale === undefined) {
      return descriptor;
    }

    let translate = translators.get(locale);

    if (!translate) {
      translate = createTranslator(locale as Locale);
      translators.set(locale, translate);
    }

    return translate.text(descriptor);
  };
}
