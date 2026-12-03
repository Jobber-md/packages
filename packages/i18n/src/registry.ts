import type { CompiledMessage } from 'icu-minify/format';

/*
 * The browser's texts. loader.cjs turns each key a
 * module names into a pure call, `message('test.title', texts)`, the texts imported from that
 * key's module (dist/keys/, scripts/compile-messages.mjs), and a prefix or a group into
 * `messages(group, value)`. The call registers the texts when the code that names the key
 * runs, and returns the key as it was; a bundler drops it, and the texts with it, when that
 * code isn't used. On the server the same calls run beside the components that name the keys.
 */

const registered = new Map<string, readonly CompiledMessage[]>();

/** A key's compiled texts, in the order of the project's locales. */
export function register(key: string, texts: readonly CompiledMessage[]): void {
  registered.set(key, texts);
}

/** A registered key's compiled text in the locale at `index` of the project's locales. */
export function registeredText(key: string, index: number): CompiledMessage | undefined {
  return registered.get(key)?.[index];
}

/** A key a module names, with its texts: registers them and gives the key back. */
export function message(key: string, texts: readonly CompiledMessage[]): string {
  registered.set(key, texts);

  return key;
}

/** A group a module names (a prefix, `audit-log.actions`): registers its keys, gives `value` back. */
export function messages<T>(group: Record<string, readonly CompiledMessage[]>, value: T): T {
  for (const [key, texts] of Object.entries(group)) {
    registered.set(key, texts);
  }

  return value;
}
