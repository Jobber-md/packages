import type { MessagePath } from './index.js';
import { readMessage } from './m.js';

/*
 * A code is its text's key: `codeKey` spells it in kebab-case, the catalog's way, and
 * `CodeKey` does the same in types, so a key built from a code is checked against the
 * catalog without a map naming it. An API keeps sending codes:
 * `ORDER_CLOSED` stays as it is; a field's text it names with `m()`, as a schema
 * does. A value of an enum gets its text the same way: `enumKey`.
 */

type SnakePart<S extends string> = S extends `${infer Head}_${infer Rest}`
  ? `${Head}-${SnakePart<Rest>}`
  : S;

type CamelPart<
  S extends string,
  First extends boolean = true,
> = S extends `${infer Letter}${infer Rest}`
  ? `${Letter extends '_'
      ? '-'
      : Letter extends Lowercase<Letter>
        ? Letter
        : First extends true
          ? Lowercase<Letter>
          : `-${Lowercase<Letter>}`}${CamelPart<Rest, false>}`
  : '';

type KeyPart<S extends string> = S extends Uppercase<S> ? Lowercase<SnakePart<S>> : CamelPart<S>;

/** `codeKey` in types: `MATERIAL_CATEGORY.create` → `material-category.create`. */
export type CodeKey<C extends string> = C extends `${infer Head}.${infer Rest}`
  ? `${KeyPart<Head>}.${CodeKey<Rest>}`
  : KeyPart<C>;

/** A code's key in the catalog: `material_category.create` → `material-category.create`, `MaterialCategory` → `material-category`. */
export function codeKey<const C extends string>(code: C): CodeKey<C> {
  return code
    .split('.')
    .map((part) =>
      part === part.toUpperCase()
        ? part.toLowerCase().replaceAll('_', '-')
        : part
            .replaceAll('_', '-')
            .replace(/(?<=.)(?<!-)[A-Z]/g, (letter) => `-${letter}`)
            .toLowerCase(),
    )
    .join('.') as CodeKey<C>;
}

/**
 * The text of an enum's value, its key the group's and the value's own:
 * `t(enumKey('common.statuses', test.status))` is `common.statuses.published`. A value whose
 * group has no text for it fails the type check where the key is used, as a map's
 * `satisfies Record<TestStatus, MessagePath>` did; the group written as a string brings its
 * texts to the page (loader.cjs). `suffix` for a text under the value's own
 * group: `enumKey('test.materials.groups', kind, 'title')`.
 */
export function enumKey<const G extends string, const V extends string>(
  group: G,
  value: V,
): `${G}.${CodeKey<V>}`;
export function enumKey<const G extends string, const V extends string, const S extends string>(
  group: G,
  value: V,
  suffix: S,
): `${G}.${CodeKey<V>}.${S}`;
export function enumKey(group: string, value: string, suffix?: string): string {
  return suffix === undefined
    ? `${group}.${codeKey(value)}`
    : `${group}.${codeKey(value)}.${suffix}`;
}

/**
 * The whole key of a message from outside the types (a schema issue, the API's
 * `details`), or `undefined` when the catalog has no text for it (zod's own "Invalid
 * input"). The message is one made by `m()`, in a schema or the API alike
 * (`errors.password-too-short{"min":8}`). `has` is the translator's `t.has`, so a key is
 * found only when the page has its text; else the API's own text says it:
 * `t(messageKey(message, t.has) ?? fallback, issueValues(issue))`.
 */
export function messageKey(
  message: string | undefined,
  has: (key: MessagePath) => boolean,
): MessagePath | undefined {
  // An app's catalog fills MessageValues; in the kit it is empty, so the key is `never` here.
  // oxlint-disable-next-line typescript/no-redundant-type-constituents
  const key = readMessage(message)?.key as MessagePath | undefined;

  return key && has(key) ? key : undefined;
}

/**
 * What an issue's text may name: the values its message carries (`m()`), and `{min}`,
 * `{max}` of a length check and a refinement's `params` for a message that names them
 * without carrying them.
 */
export function issueValues(issue: {
  message?: string | undefined;
  minimum?: unknown;
  maximum?: unknown;
  params?: unknown;
}): Record<string, string | number | Date> {
  const values: Record<string, string | number | Date> = {};

  if (typeof issue.minimum === 'number' || typeof issue.minimum === 'bigint') {
    values['min'] = Number(issue.minimum);
  }

  if (typeof issue.maximum === 'number' || typeof issue.maximum === 'bigint') {
    values['max'] = Number(issue.maximum);
  }

  if (typeof issue.params === 'object' && issue.params !== null) {
    for (const [name, value] of Object.entries(issue.params)) {
      if (typeof value === 'string' || typeof value === 'number') {
        values[name] = value;
      }
    }
  }

  for (const [name, value] of Object.entries(readMessage(issue.message)?.values ?? {})) {
    if (typeof value === 'string' || typeof value === 'number' || value instanceof Date) {
      values[name] = value;
    }
  }

  return values;
}
