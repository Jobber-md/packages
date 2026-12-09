// The types of ./compiler.mjs, which runs with no build.

export interface CompileOptions {
  /** The owner's folder, or any of its workspace's with `workspace`; the current one by default. */
  root?: string;
  /** Every owner of the workspace instead of the one in `root`. */
  workspace?: boolean;
}

/** Where a watcher's runs go: a line per owner, or the problems of a run that failed. */
export interface WatchReport {
  compiled?: (summary: string) => void;
  failed?: (message: string) => void;
}

/**
 * Checks the texts and writes their files (`i18n-messages`): a line per owner. Throws with every
 * problem.
 */
export function compileMessages(options?: CompileOptions): string;

/** The same, and again on every change of the texts; the function it returns stops watching. */
export function watchMessages(options?: CompileOptions, report?: WatchReport): () => void;

/** What an app's bundler needs of its texts. */
export interface OwnerTexts {
  /** The owner's package name. */
  name: string;
  /** The absolute folder of its catalog (`catalog` of its settings); none for a package that isn't an app. */
  catalog: string | undefined;
  /** The installed packages whose texts it shows: the bundler compiles them as its own. */
  transpilePackages: string[];
}

/** The owner in `root` (the current folder by default): see OwnerTexts. Throws on a setting it can't use. */
export function describeOwner(root?: string): OwnerTexts;

/** A key no source names (`unusedMessages`). */
export interface UnusedMessage {
  /** The package whose texts have it. */
  owner: string;
  /** The key, `orders.statuses.archived`. */
  key: string;
  /** The file of the default locale that holds it, from the workspace's root. */
  file: string;
}

/**
 * The keys of the owner in `root` (every owner of the workspace with `workspace`) that no source
 * names: its own code's, and that of every package of the workspace that depends on it. Only the
 * owner's own texts; nothing is written. Throws on a setting it can't use.
 */
export function unusedMessages(options?: CompileOptions): UnusedMessage[];
