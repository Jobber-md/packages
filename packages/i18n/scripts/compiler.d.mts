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
