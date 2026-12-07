import type { MessageValues } from './index.js';

/** A rich text's tag: the chunks inside it in, what to render out. */
export type Tag = (chunks: unknown[]) => unknown;

/** Any text's full key: `errors.password-too-short`. */
// An app's catalog fills MessageValues; in the kit it is empty, so the key is `never` here.
// oxlint-disable-next-line typescript/no-redundant-type-constituents
export type MessageKey = keyof MessageValues & string;

/** What follows a key of a catalog's `Values`: its ICU values, or nothing for a text without any. */
export type ArgsOf<Values, K extends keyof Values> = [Values[K]] extends [never]
  ? []
  : [values: Values[K]];

type IsUnion<T, All = T> = T extends unknown ? ([All] extends [T] ? false : true) : never;

/**
 * What follows a key in a translator's call: for a key written out, exactly its values; for
 * a key built as the code runs (a union of keys: `t(\`skill.levels.${level}\`)`), any values,
 * since each of the keys may want others.
 */
export type KeyArgs<Values, K extends keyof Values> =
  IsUnion<K> extends true ? [values?: Record<string, unknown>] : ArgsOf<Values, K>;

/**
 * What a helper takes to translate keys it holds (`levelName(levels, kind, locale, t)`): the
 * call both `useTranslations()` and `getTranslations()` give.
 */
export interface Translate {
  <K extends MessageKey>(key: K, ...values: KeyArgs<MessageValues, K>): string;
}

/** What follows a UI key: its ICU values, or nothing for a text without arguments. */
export type ValuesArg<K extends MessageKey> = ArgsOf<MessageValues, K>;

declare const messageKey: unique symbol;

/**
 * A text not yet translated: its key and values. A function: zod calls it as
 * it checks a value, so the issue gets the text in the reader's language
 * (`setMessageResolver`). As a string (`String(…)`, a template, JSON) it is its key and
 * values, `errors.password-too-short{"min":8}`, which passes unchanged through the API's JSON
 * and a database row; `readMessage()` reads it back. A message without values is the same
 * object every time, so `m('errors.x') === m('errors.x')`; one with values is made anew,
 * compared as a string.
 */
export interface Message<K extends MessageKey = MessageKey> {
  /** The text in the reader's language: what zod puts in the issue. */
  (issue?: unknown): string;
  /** zod's params, `z.minLength(8, m(…))` and `{ path, error: m(…) }`: the message itself. */
  readonly error: Message<K>;
  readonly [messageKey]: K;
  toString(): string;
  toJSON(): string;
}

const asItIs = (descriptor: string) => descriptor;

/** How a message is written where the code runs: its key and values (the API), or its text (a page). */
let resolver: (descriptor: string) => string = asItIs;

/**
 * The way to write a message, set where the language is known: the page's
 * translator in the browser, and on a Node server `fromCurrentLocale` of `./node`, which writes
 * each request's messages in its own language (`withLocale`). Without one a message
 * stays its key and values: an API adds the text by `Accept-Language`
 * (`preferredLocale`), a Server Action translates its issues itself. `undefined` puts that back.
 */
export function setMessageResolver(next: ((descriptor: string) => string) | undefined): void {
  resolver = next ?? asItIs;
}

/** Messages without values, by key: as many as the catalog has keys. */
const withoutValues = new Map<string, Message>();

/**
 * A text as a value, translated where the language is known: the browser as zod checks, the
 * API, a Server Action, a letter. The key is checked against the catalog, the values against
 * its ICU arguments: `z.minLength(8, m('errors.password-too-short', { min: 8 }))`.
 */
export function m<K extends MessageKey>(key: K, ...[values]: ValuesArg<K>): Message<K> {
  if (values !== undefined) {
    return newMessage(key + valuesJson(values)) as Message<K>;
  }

  let made = withoutValues.get(key);

  if (!made) {
    made = newMessage(key);
    withoutValues.set(key, made);
  }

  return made as Message<K>;
}

function newMessage(descriptor: string): Message {
  const text = Object.assign(() => resolver(descriptor), {
    toString: () => descriptor,
    toJSON: () => descriptor,
  });

  return Object.assign(text, { error: text }) as unknown as Message;
}

function valuesJson(values: unknown): string {
  return JSON.stringify(values, function (name, value: unknown) {
    // JSON.stringify has called the date's toJSON already: the original is on `this`.
    const original: unknown = (this as Record<string, unknown>)[name];

    return original instanceof Date ? { $date: original.toISOString() } : value;
  });
}

const keyShape = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

/**
 * A message's key and values, or `undefined` for a string that isn't one (zod's own
 * "Invalid input", a text already written). Whether the catalog has the key
 * is the caller's to check (`t.has`).
 */
export function readMessage(
  message: string | Message | undefined,
): { key: string; values: Record<string, unknown> } | undefined {
  if (!message) {
    return undefined;
  }

  const text = String(message);

  const brace = text.indexOf('{');
  const key = brace === -1 ? text : text.slice(0, brace);

  if (!keyShape.test(key)) {
    return undefined;
  }

  if (brace === -1) {
    return { key, values: {} };
  }

  try {
    const values: unknown = JSON.parse(text.slice(brace), (_, value: unknown) =>
      typeof value === 'object' && value !== null && '$date' in value
        ? new Date(String(value.$date))
        : value,
    );

    return typeof values === 'object' && values !== null
      ? { key, values: values as Record<string, unknown> }
      : undefined;
  } catch {
    return undefined;
  }
}
