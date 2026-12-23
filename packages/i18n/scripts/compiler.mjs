// The compiler of texts, `i18n-messages` (./compile-messages.mjs) and `withI18n` of
// @jobber-space/i18n-next, which runs it as an app's next.config.ts loads: checks the texts of an
// owner and writes the types of their keys.
// The settings are one object of a package.json, `"i18n"` (settingsOf): `locales`, `messages` and
// `app`.
// An owner is a package that names its folder of texts, `"messages": "messages"`; the engine holds
// none. For the owner it writes:
//   src/generated/values.ts       its UI texts, messages/<locale>/<namespace>.json: keys added to
//                                 the engine's MessageValues (`declare module`)
//   src/generated/mail-values.ts  its letters, messages/mail/<locale>.json: MailMessageValues
//   src/generated/locales.ts      `locales`, `Locale`, `defaultLocale`, `isLocale`
//   src/generated/mail-translator.ts  the letters' `createMailTranslator`, over their catalog
// An app's texts are joined with those of every owner it depends on, through every level (of the
// workspace, and of the installed packages), and its types cover all of them. A Node app
// (`"app": true`) gets its translator as code, which its own `tsc` builds with the rest:
//   src/generated/translator.ts   `createTranslator`, `catalogs`, `Messages`
// and a Next app (a package with a next.config) its catalog, which `withI18n` gives the bundler:
//   .i18n/catalogs/<locale>.json  each locale's whole catalog, for the app's server translator
//   .i18n/keys/, .i18n/groups/, .i18n/keys.json   the browser's texts, for the loader
// and with `pseudoLocale` (`next dev`, by `withI18n`), the same for one more locale after the
// project's, made of the default one's texts (./pseudo-locale.mjs). It takes its locales from
// @jobber-space/i18n-next/locales, so it gets no src/generated/locales.ts.
//
// The locales are the project's: `"locales": ["de", "fr"]`, the default one first, in the
// package.json of the owner itself, of a package it depends on, or of the workspace's root.
//
// A namespace comes from one owner only.
//
// Fails before any owner on a setting of the workspace it doesn't know or can't use.
// Fails with the file and the key, writing nothing, and with `workspace` after checking every
// owner, on (`pnpm messages:lint`, build and typecheck):
//   - a message that doesn't parse, has no `other` case, or has `offset` (icu-minify's
//     production compile drops it without a word);
//   - an empty text; a key the default locale has and another lacks, or the other way round;
//     a namespace file missing in a locale (one line for the file, not one per key);
//   - ICU arguments and tags that differ from the default locale's: their names, or how they
//     are used (text, number, date, select, tag);
//   - in a plural: a case the locale has no numbers for (`few` in en), an exact case `=0` the
//     default locale has and this one lacks, a case without the count that covers several
//     numbers in this locale (ru `one {один файл}` also says 21 and 31).
// The types come from the default locale, so the other locales must match it.
//
// `unusedMessages` (`i18n-messages --unused`) lists the keys of an owner's own texts that no
// source names: its own code's, and that of every package of the workspace that depends on it.
//
// The functions run one after another in a process (all of it is synchronous): the workspace
// and the owner being compiled are this module's state, set anew by each call.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  watch,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import compile from 'icu-minify/compile';

import { pseudoLocaleOf, pseudoText } from './pseudo-locale.mjs';

// The loader's walk of a module's strings (CommonJS, as the loader is): a key the loader brings
// to a page is one `unusedMessages` sees used.
const { literalsOf } = createRequire(import.meta.url)('./literals.cjs');

/** The engine's own name: the module the types add their keys to. */
const engineName = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
).name;

/** The folder of a Next app's catalog. */
const CATALOG = '.i18n';

/*
 * The workspace (useWorkspace): the folder a call runs for (the owner's, or any of the
 * workspace's with `workspace`), the workspace's root, its packages by name, the root's package and
 * the owners of texts among them.
 */
let startDirectory;
let workspaceRoot;
let packages;
let rootPackage;
let owners;

/*
 * The owner being compiled (useOwner): its folder, its messages, the folders its catalog is made
 * of (its own, and for an app the owners it depends on), and where a Next app's catalog goes.
 */
let root;
let messagesDirectory;
let sources;
let catalogDirectory;
/** The project's locales (`locales` of its settings) and the default one. */
let locales;
let defaultLocale;
/** The pseudo-locale's code where this call writes one (`pseudoLocale`), else null. */
let pseudoLocale = null;

/** A workspace's folders of packages, its globs without `/*`: `packages`, `core/packages`. */
function packageFolders(workspaceFile) {
  const workspace = readFileSync(workspaceFile, 'utf8');

  // Indented or not: `turbo prune` writes the list without (the images' builds).
  return [...workspace.matchAll(/^\s*-\s+'?([\w./-]+)\/\*'?\s*$/gm)].map((m) => m[1]);
}

/**
 * The workspace of the folder it runs for: the outermost pnpm-workspace.yaml above it whose globs
 * take it in (a repository may hold another in a folder of its own, a submodule), or the one in the
 * folder itself. A project without a workspace is its own folder.
 */
function findWorkspaceRoot() {
  let found = startDirectory;

  for (
    let directory = path.dirname(startDirectory);
    directory !== path.dirname(directory);
    directory = path.dirname(directory)
  ) {
    const file = path.join(directory, 'pnpm-workspace.yaml');
    const folder = path.relative(directory, path.dirname(startDirectory)).split(path.sep).join('/');

    if (existsSync(file) && packageFolders(file).includes(folder)) {
      found = directory;
    }
  }

  return found;
}

/** A path for messages: from the workspace's root, with `/`. */
const fromRoot = (directory) => path.relative(workspaceRoot, directory).split(path.sep).join('/');

/** A folder's package, or undefined without a package.json. */
function packageAt(directory) {
  const manifestFile = path.join(directory, 'package.json');

  return existsSync(manifestFile)
    ? { directory, manifest: JSON.parse(readFileSync(manifestFile, 'utf8')) }
    : undefined;
}

/** Every package of the workspace by its name: its folder and its package.json. */
function workspacePackages() {
  const found = new Map();
  const workspaceFile = path.join(workspaceRoot, 'pnpm-workspace.yaml');

  // A pnpm-workspace.yaml without packages holds only pnpm's settings (`overrides`): the project
  // is its root's package alone, as without the file.
  if (!existsSync(workspaceFile) || packageFolders(workspaceFile).length === 0) {
    const single = packageAt(workspaceRoot);

    return single ? found.set(single.manifest.name, single) : found;
  }

  for (const parent of packageFolders(workspaceFile)) {
    const parentDirectory = path.join(workspaceRoot, parent);

    if (!existsSync(parentDirectory)) {
      continue;
    }

    for (const entry of readdirSync(parentDirectory, { withFileTypes: true }).toSorted((a, b) =>
      a.name.localeCompare(b.name),
    )) {
      const member = entry.isDirectory()
        ? packageAt(path.join(parentDirectory, entry.name))
        : undefined;

      if (member) {
        found.set(member.manifest.name, member);
      }
    }
  }

  return found;
}

/** An installed package as Node finds it from `from`: the nearest node_modules above that has it. */
function installedPackage(name, from) {
  for (
    let directory = from;
    directory !== path.dirname(directory);
    directory = path.dirname(directory)
  ) {
    const candidate = path.join(directory, 'node_modules', name);

    if (existsSync(path.join(candidate, 'package.json'))) {
      return packageAt(realpathSync(candidate));
    }
  }

  return undefined;
}

/** The settings a package.json may have, and what a right value of each is. */
const settings = {
  messages: { valid: isFolder, expected: 'a folder: "messages"' },
  locales: {
    valid: isLocaleList,
    expected: 'a list of locales, the default one first: ["de", "fr"]',
  },
  app: { valid: (value) => value === true, expected: 'true, or left out' },
};

/** The settings that are gone, and what stands for each now. */
const formerSettings = {
  catalog:
    'gone: a Next app is known by its next.config, and a Node app says "app": true and takes createTranslator from src/generated/translator.ts',
  generateLocales:
    'gone: src/generated/locales.ts is always written (a Next app has @jobber-space/i18n-next/locales), take it out',
};

function isFolder(value) {
  return typeof value === 'string' && value !== '';
}

function isLocaleList(value) {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    new Set(value).size === value.length &&
    value.every(
      (locale) => typeof locale === 'string' && /^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(locale),
    )
  );
}

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** A package's settings: the object `"i18n"` of its package.json, empty without one. */
const settingsOf = ({ manifest }) => (isObject(manifest.i18n) ? manifest.i18n : {});

/** What is wrong with a package's settings, a line each. */
function settingsProblems({ manifest }) {
  const name = manifest.name ?? "the workspace's root";

  if (manifest.i18n === undefined) {
    return [];
  }

  if (!isObject(manifest.i18n)) {
    return [`${name}: "i18n" in package.json is an object of settings`];
  }

  return Object.entries(manifest.i18n).flatMap(([key, value]) => {
    if (Object.hasOwn(formerSettings, key)) {
      return [`${name}: "${key}" of "i18n" in package.json is ${formerSettings[key]}`];
    }

    if (!Object.hasOwn(settings, key)) {
      return [
        `${name}: "i18n" in package.json has no setting "${key}", only ${Object.keys(settings).join(', ')}`,
      ];
    }

    return settings[key].valid(value)
      ? []
      : [`${name}: "${key}" of "i18n" in package.json is ${settings[key].expected}`];
  });
}

/**
 * Whether a package names the locales. An installed one does only if it has the engine: another
 * tool may keep settings of its own under `"i18n"`.
 */
const namesLocales = (candidate) =>
  settingsOf(candidate).locales !== undefined &&
  (isOfWorkspace(candidate) || dependsOnEngine(candidate));

/** Whether a package is one of the workspace's, its root among them. */
const isOfWorkspace = ({ directory, manifest }) =>
  directory === workspaceRoot || packages.get(manifest.name)?.directory === directory;

/** Whether a package has texts of its own. */
const hasTexts = (candidate) => typeof settingsOf(candidate).messages === 'string';

/** Whether a package is a Next app, which its next.config says. */
const isNextApp = ({ directory }) =>
  ['ts', 'mts', 'js', 'mjs'].some((extension) =>
    existsSync(path.join(directory, `next.config.${extension}`)),
  );

/** Whether an owner is an app, whose catalog joins its dependencies' texts. */
const isApp = (owner) => settingsOf(owner).app === true || isNextApp(owner);

/** An owner's folder of texts as a source of namespaces. */
function sourceOf(owner) {
  const directory = path.join(owner.directory, settingsOf(owner).messages);

  return { directory, name: fromRoot(directory) };
}

/**
 * The packages a package depends on, through every level, as far as they are the project's: those
 * of its workspace, and the installed ones that own texts or name the locales.
 */
function dependenciesOf(start) {
  const seen = new Set([start.manifest.name]);
  const queue = [start];
  const found = [];

  while (queue.length > 0) {
    const { directory, manifest } = queue.shift();

    for (const name of Object.keys({
      ...manifest.dependencies,
      ...manifest.devDependencies,
      ...manifest.peerDependencies,
    })) {
      if (seen.has(name)) {
        continue;
      }

      const dependency = packages.get(name) ?? installedPackage(name, directory);

      if (
        !dependency ||
        !(packages.has(name) || hasTexts(dependency) || namesLocales(dependency))
      ) {
        continue;
      }

      seen.add(name);
      queue.push(dependency);
      found.push(dependency);
    }
  }

  return found;
}

/** Whether a package lists `name` among its own dependencies, so the name resolves there. */
const dependsOn = ({ manifest }, name) =>
  [manifest.dependencies, manifest.devDependencies, manifest.peerDependencies].some(
    (listed) => listed?.[name] !== undefined,
  );

/** Whether a package lists the engine among its own dependencies. */
const dependsOnEngine = (candidate) => dependsOn(candidate, engineName);

/**
 * The project's locales for `owner`: its own, or those of a package it depends on and of the
 * workspace's root, which have to be the same.
 */
function localesOf(owner, dependencies) {
  const shared = dependencies.filter(namesLocales);
  const atRoot = rootPackage && namesLocales(rootPackage) ? [rootPackage] : [];
  const holders = namesLocales(owner) ? [owner] : [...shared, ...atRoot];
  const [holder] = holders;

  if (!holder) {
    throw new Error(
      `compile-messages: ${owner.manifest.name}: no "locales" of "i18n" in its package.json, in that of a package it depends on or in the workspace's root`,
    );
  }

  const named = settingsOf(holder).locales;

  if (!isLocaleList(named)) {
    throw new Error(
      `compile-messages: ${holder.manifest.name ?? "the workspace's root"}: "locales" of "i18n" in package.json is ${settings.locales.expected}`,
    );
  }

  const others = holders.filter(
    (other) => JSON.stringify(settingsOf(other).locales) !== JSON.stringify(named),
  );

  if (others.length > 0) {
    throw new Error(
      `compile-messages: ${owner.manifest.name}: different "locales" of "i18n": ${[holder, ...others].map((other) => `${other.manifest.name ?? "the workspace's root"} (${settingsOf(other).locales})`).join(', ')}`,
    );
  }

  return named;
}

/**
 * The workspace of `directory` from here on: its root, its packages and the owners of texts
 * among them, read anew, so that a watcher's next run sees a package added meanwhile.
 */
function useWorkspace(directory) {
  startDirectory = realpathSync(path.resolve(directory));
  workspaceRoot = findWorkspaceRoot();
  packages = workspacePackages();
  // The workspace's root, where a project's packages may share one list of locales.
  rootPackage = packageAt(workspaceRoot);
  // Whoever says anything under "i18n": the packages that name a folder of texts (`messages`), the
  // apps that only join others' (`app`), and those that ask for the locales alone (`"i18n": {}`).
  owners = [...packages.values()].filter((candidate) => candidate.manifest.i18n !== undefined);
}

/**
 * Compiles `owner` from here on. A package's types are its own keys; an app joins
 * its texts with those of the owners it depends on and writes the types of all of them (the same
 * keys twice merge into one), with its translator, or a Next app's catalog.
 */
function useOwner(owner) {
  const { directory } = owner;
  const { messages } = settingsOf(owner);

  root = directory;
  messagesDirectory = messages ? path.join(directory, messages) : null;
  catalogDirectory = isNextApp(owner) ? path.join(directory, CATALOG) : null;

  const own = hasTexts(owner) ? [owner] : [];
  const dependencies = dependenciesOf(owner);

  sources = (isApp(owner) ? [...own, ...dependencies.filter(hasTexts)] : own).map(sourceOf);

  locales = localesOf(owner, dependencies);
  defaultLocale = locales[0];
}

/**
 * A locale's namespace files across the sources, `{ namespace: file }`; a namespace two sources
 * give is an error, as the catalog would keep one of them without a word.
 */
function namespaceFiles(locale) {
  const files = {};

  for (const { directory, name } of sources) {
    const localeDirectory = path.join(directory, locale);

    if (!existsSync(localeDirectory)) {
      continue;
    }

    for (const file of readdirSync(localeDirectory).filter((entry) => entry.endsWith('.json'))) {
      const namespace = path.basename(file, '.json');

      if (files[namespace]) {
        throw new Error(
          `compile-messages: the namespace ${namespace} comes from two folders: ${fromRoot(files[namespace])} and ${name}/${locale}/${file}`,
        );
      }

      files[namespace] = path.join(localeDirectory, file);
    }
  }

  return Object.fromEntries(Object.entries(files).toSorted(([a], [b]) => a.localeCompare(b)));
}

/** One dotted part of a key: lower-case words joined by single hyphens (`next-step`). */
const KEBAB_PART = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const TYPE_SELECT = 1;
const TYPE_PLURAL = 2;
const TYPE_SELECTORDINAL = 3;
const TYPE_NUMBER = 4;
const TYPE_DATE = 5;
const TYPE_TIME = 6;

/** Every text of a JSON tree as `{ 'errors.password-too-short': '…' }`, keys under `prefix`. */
function flatten(node, prefix, into) {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') {
      into[prefix + key] = value;
    } else {
      flatten(value, `${prefix}${key}.`, into);
    }
  }

  return into;
}

/** A locale's UI catalog: one file per namespace, the namespace the key's first part. */
function readUiCatalog(locale) {
  const catalog = {};

  for (const [namespace, file] of Object.entries(namespaceFiles(locale))) {
    flatten(JSON.parse(readFileSync(file, 'utf8')), `${namespace}.`, catalog);
  }

  return catalog;
}

/** Where the owner's letters are, `messages/mail/`, or none. */
function mailDirectory() {
  if (!messagesDirectory) {
    return undefined;
  }

  const directory = path.join(messagesDirectory, 'mail');

  return existsSync(directory) ? directory : undefined;
}

/** A locale's letters: one file, `<source>/mail/<locale>.json`. */
function readMailCatalog(locale) {
  const flat = {};

  flatten(JSON.parse(readFileSync(path.join(mailDirectory(), `${locale}.json`), 'utf8')), '', flat);

  return flat;
}

/** A locale's namespaces: the files of messages/<locale>/ in every source, without `.json`. */
function uiNamespaces(locale) {
  return Object.keys(namespaceFiles(locale));
}

const catalogs = [
  {
    // UI texts: messages/<locale>/<namespace>.json in some source.
    present: () => sources.some(({ directory }) => existsSync(path.join(directory, defaultLocale))),
    read: readUiCatalog,
    namespaces: uiNamespaces,
    fileOf: (locale, key) => namespaceFiles(locale)[key.split('.')[0]],
    get outputFile() {
      return path.join(root, 'src/generated/values.ts');
    },
    get source() {
      return `messages/${defaultLocale}/`;
    },
    name: 'MessageValues',
    doc: 'Every key of the UI catalog and its ICU arguments; `never` for a text without any.',
    // No `{at, date}` or `{at, time}`: the translators run in static shells, which can't know
    // the reader's zone, so a date comes in formatted by the formatter.
    dates: false,
  },
  {
    // Letters: <source>/mail/<locale>.json, the source that has them.
    present: () => mailDirectory() !== undefined,
    read: readMailCatalog,
    fileOf: (locale) => path.join(mailDirectory(), `${locale}.json`),
    get outputFile() {
      return path.join(root, 'src/generated/mail-values.ts');
    },
    get source() {
      return `${fromRoot(mailDirectory())}/${defaultLocale}.json`;
    },
    name: 'MailMessageValues',
    doc: "Every key of the letters' catalog and its ICU arguments; `never` for a text without any.",
    // A letter's translator gets the reader's zone (`createMailTranslator(locale, { timeZone })`).
    dates: true,
  },
];

// The named styles the translators know (namedStyles in src/catalog-translator.ts, as
// intl-messageformat's): any other name would be formatted as the default without a word.
const namedStyles = {
  [TYPE_NUMBER]: ['integer', 'currency', 'percent'],
  [TYPE_DATE]: ['short', 'medium', 'long', 'full'],
  [TYPE_TIME]: ['short', 'medium', 'long', 'full'],
};

/** The named styles a compiled message uses that the translators don't know. */
function unknownStyles(nodes, found = []) {
  for (const node of typeof nodes === 'string' ? [] : nodes) {
    if (!Array.isArray(node)) {
      continue;
    }

    const [name, type, style] = node;

    if (namedStyles[type] && typeof style === 'string' && !namedStyles[type].includes(style)) {
      found.push(`{${name}, …, ${style}}`);
    }

    for (const branch of [
      ...(typeof style === 'object' && style !== null && !namedStyles[type]
        ? Object.values(style)
        : []),
      ...(typeof type !== 'number' ? node.slice(1) : []),
    ]) {
      if (Array.isArray(branch)) {
        unknownStyles(branch, found);
      }
    }
  }

  return found;
}

/** The type each argument of a compiled message takes, added to `args`. */
function argumentTypes(nodes, args) {
  const add = (name, type) => {
    const types = args.get(name) ?? new Set();

    types.add(type);
    args.set(name, types);
  };

  for (const node of typeof nodes === 'string' ? [] : nodes) {
    if (!Array.isArray(node)) {
      continue;
    }

    const [name, type, options] = node;

    if (type === undefined) {
      add(name, 'string | number | readonly string[]');
      continue;
    }

    if (typeof type !== 'number') {
      // A tag: ["b", …chunks]. Its chunks may hold arguments too.
      add(name, 'Tag');
      argumentTypes(node.slice(1), args);
      continue;
    }

    if (type === TYPE_PLURAL || type === TYPE_SELECTORDINAL || type === TYPE_NUMBER) {
      add(name, 'number');
    } else if (type === TYPE_DATE || type === TYPE_TIME) {
      add(name, 'Date');
    } else if (type === TYPE_SELECT) {
      const cases = Object.keys(options).filter((value) => value !== 'other');
      // A select with a `true` or `false` case takes a boolean as it is: icu-minify matches its text.
      const union = [
        ...cases.map((value) => `'${value}'`),
        ...(cases.includes('true') || cases.includes('false') ? ['boolean'] : []),
      ].join(' | ');

      add(
        name,
        Object.hasOwn(options, 'other') ? (union ? `${union} | (string & {})` : 'string') : union,
      );
    }

    if (typeof options === 'object' && options !== null) {
      for (const branch of Object.values(options)) {
        if (Array.isArray(branch)) {
          argumentTypes(branch, args);
        }
      }
    }
  }

  return args;
}

/**
 * The arguments and tags of a compiled message, `{name}` and `<name>`, each with how it is used:
 * `text`, `number` (a plural, an ordinal, `{n, number}`), `number, percent`, `date, short`,
 * `select`, `tag`. Two locales of one text must give the same.
 */
function argumentUses(nodes, uses = new Map()) {
  const add = (name, use) => {
    const set = uses.get(name) ?? new Set();

    set.add(use);
    uses.set(name, set);
  };

  for (const node of typeof nodes === 'string' ? [] : nodes) {
    if (!Array.isArray(node)) {
      continue;
    }

    const [name, type, options] = node;

    if (type === undefined) {
      add(`{${name}}`, 'text');
      continue;
    }

    if (typeof type !== 'number') {
      add(`<${name}>`, 'tag');
      argumentUses(node.slice(1), uses);
      continue;
    }

    if (type === TYPE_PLURAL || type === TYPE_SELECTORDINAL) {
      add(`{${name}}`, 'number');
    } else if (type === TYPE_SELECT) {
      add(`{${name}}`, 'select');
    } else {
      const kind = type === TYPE_NUMBER ? 'number' : type === TYPE_DATE ? 'date' : 'time';
      const style = typeof options === 'string' ? options : JSON.stringify(options);

      add(`{${name}}`, options === undefined ? kind : `${kind}, ${style}`);
      continue;
    }

    for (const branch of Object.values(options)) {
      argumentUses(branch, uses);
    }
  }

  return uses;
}

/*
 * The order `toSorted()` gives strings, by UTF-16 code unit, written out: lint can't tell these
 * lists hold strings, and the order of what is written must not depend on the machine's locale.
 */
function byCodeUnit(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** How a message uses one argument or tag, `number | text`; `none` where it doesn't have it. */
function useOf(uses, name) {
  return uses.has(name) ? [...uses.get(name)].toSorted(byCodeUnit).join(' | ') : 'none';
}

/**
 * The plurals of a compiled message, read as `eloqnt lint` did: each one's
 * variable, cardinal or ordinal, its categories (`one`, `few`, `other`), its exact cases (`=0`)
 * and the cases that show the count (`#`, or the variable itself). A variable shown outside its
 * plural shows it in every case.
 */
function pluralBlocks(nodes) {
  const blocks = [];
  const outside = new Set();

  const walk = (branch, stack) => {
    for (const node of typeof branch === 'string' ? [] : branch) {
      if (node === 0) {
        const innermost = stack.at(-1);

        innermost?.block.showing.add(innermost.key);
        continue;
      }

      if (!Array.isArray(node)) {
        continue;
      }

      const [name, type, options] = node;

      if (type === undefined || type === TYPE_NUMBER) {
        const enclosing = stack.filter(({ block }) => block.variable === name);

        for (const { block, key } of enclosing) {
          block.showing.add(key);
        }

        if (enclosing.length === 0) {
          outside.add(name);
        }
      } else if (typeof type !== 'number') {
        walk(node.slice(1), stack);
      } else if (type === TYPE_PLURAL || type === TYPE_SELECTORDINAL) {
        const block = {
          variable: name,
          type: type === TYPE_PLURAL ? 'cardinal' : 'ordinal',
          categories: new Set(),
          exact: new Set(),
          showing: new Set(),
        };

        blocks.push(block);

        for (const [key, value] of Object.entries(options)) {
          (key.startsWith('=') ? block.exact : block.categories).add(key);
          walk(value, [...stack, { block, key }]);
        }
      } else if (type === TYPE_SELECT) {
        for (const value of Object.values(options)) {
          walk(value, stack);
        }
      }
    }
  };

  walk(nodes, []);

  for (const block of blocks) {
    if (outside.has(block.variable)) {
      for (const key of [...block.categories, ...block.exact]) {
        block.showing.add(key);
      }
    }
  }

  return blocks;
}

const categoryOrder = ['zero', 'one', 'two', 'few', 'many', 'other'];
const sampleNumbers = [...Array.from({ length: 200 }, (_, index) => index), 1e6, 2e6];
const pluralNumbers = new Map();

/** The plural categories a locale has, `zero` to `other`. */
function pluralCategories(locale, type) {
  const categories = new Intl.PluralRules(locale, { type }).resolvedOptions().pluralCategories;

  return categoryOrder.filter((category) => categories.includes(category));
}

/** The numbers of 0–199, 10⁶ and 2·10⁶ that fall into `category` in the locale. */
function numbersOf(locale, type, category) {
  const id = `${locale}:${type}`;

  if (!pluralNumbers.has(id)) {
    const rules = new Intl.PluralRules(locale, { type });
    const byCategory = new Map();

    for (const number of sampleNumbers) {
      const name = rules.select(number);

      byCategory.set(name, [...(byCategory.get(name) ?? []), number]);
    }

    pluralNumbers.set(id, byCategory);
  }

  return pluralNumbers.get(id).get(category) ?? [];
}

/**
 * The plural cases a message lacks in `locale`: a category of the locale with whole numbers of its
 * own the message doesn't name, which icu-minify would write with `other` ("2 файлов"). Exact
 * cases (`=1`) that take all of a category's numbers stand for it. One category alone may be
 * left to `other` where `other` has no whole numbers (ru's `many`): `other` then only says
 * fractions, and folding the two is correct and common.
 */
function missingPluralCases(locale, nodes) {
  const problems = [];

  for (const block of pluralBlocks(nodes)) {
    const missing = pluralCategories(locale, block.type)
      .filter((category) => category !== 'other' && !block.categories.has(category))
      .map((category) => ({
        category,
        numbers: numbersOf(locale, block.type, category).filter(
          (number) => !block.exact.has(`=${number}`),
        ),
      }))
      .filter(({ numbers }) => numbers.length > 0);

    if (
      missing.length === 0 ||
      (missing.length === 1 &&
        block.categories.has('other') &&
        numbersOf(locale, block.type, 'other').length === 0)
    ) {
      continue;
    }

    const cases = missing.map(
      ({ category, numbers }) =>
        `${category} (${numbers.slice(0, 2).join(', ')}${numbers.length > 2 ? ', …' : ''})`,
    );

    problems.push(
      `{${block.variable}, ${block.type === 'cardinal' ? 'plural' : 'selectordinal'}} lacks plural case ${cases.join(', ')} of ${locale}`,
    );
  }

  return problems;
}

/** What a locale's plurals get wrong against the default locale's text of the same key. */
function pluralProblems(locale, sourceNodes, targetNodes) {
  const problems = [];
  const sourceBlocks = Map.groupBy(
    pluralBlocks(sourceNodes),
    (block) => `${block.type}:${block.variable}`,
  );
  const seen = new Map();
  const unreachable = new Set();
  const missingExact = new Set();
  const uncounted = new Map();

  for (const block of pluralBlocks(targetNodes)) {
    const id = `${block.type}:${block.variable}`;
    const index = seen.get(id) ?? 0;
    const categories = pluralCategories(locale, block.type);

    seen.set(id, index + 1);

    for (const category of block.categories) {
      if (!categories.includes(category)) {
        unreachable.add(category);
      }
    }

    const counterparts = sourceBlocks.get(id) ?? [];
    const counterpart = counterparts[index];

    if (!counterpart) {
      continue;
    }

    for (const value of counterpart.exact) {
      if (!block.exact.has(value)) {
        missingExact.add(value);
      }
    }

    for (const category of block.categories) {
      // Only where the default locale shows the count: a case without it on purpose stays.
      if (
        !categories.includes(category) ||
        block.showing.has(category) ||
        !counterparts.every((other) => other.showing.has(category) || other.showing.has('other'))
      ) {
        continue;
      }

      const covered =
        category === 'other'
          ? categories
              .filter((name) => name === 'other' || !block.categories.has(name))
              .flatMap((name) => numbersOf(locale, block.type, name))
              .toSorted((a, b) => a - b)
          : numbersOf(locale, block.type, category);
      const numbers = covered.filter((number) => !block.exact.has(`=${number}`));

      if (numbers.length > 1) {
        uncounted.set(
          category,
          `${category} (${numbers.slice(0, 2).join(', ')}${numbers.length > 2 ? ', …' : ''})`,
        );
      }
    }
  }

  if (unreachable.size > 0) {
    problems.push(
      `plural case ${categoryOrder.filter((name) => unreachable.has(name)).join(', ')} never happens in ${locale}`,
    );
  }

  if (missingExact.size > 0) {
    problems.push(
      `no exact plural case ${[...missingExact].toSorted(byCodeUnit).join(', ')}, which ${defaultLocale} has`,
    );
  }

  if (uncounted.size > 0) {
    problems.push(
      `plural case without the count covers several numbers in ${locale}: ${categoryOrder
        .filter((name) => uncounted.has(name))
        .map((name) => uncounted.get(name))
        .join(', ')}`,
    );
  }

  return problems;
}

/**
 * Every other locale against the default one: the keys and namespaces one has and the other
 * lacks, and the texts whose arguments or plurals differ. `texts` and `compiled` by locale.
 */
function compareLocales({ namespaces, fileOf }, texts, compiled) {
  const problems = [];
  const source = texts[defaultLocale];
  const at = (locale, key) => fromRoot(fileOf(locale, key));

  for (const locale of locales.filter((name) => name !== defaultLocale)) {
    const target = texts[locale];
    const skipped = [];

    // A whole file missing is one line, not one per key.
    if (namespaces) {
      const expected = new Set(namespaces(defaultLocale));
      const actual = new Set(namespaces(locale));

      for (const namespace of expected.difference(actual)) {
        problems.push(
          `${at(defaultLocale, `${namespace}.`)}: no ${locale} copy (${locale}/${namespace}.json)`,
        );
        skipped.push(`${namespace}.`);
      }

      for (const namespace of actual.difference(expected)) {
        problems.push(`${at(locale, `${namespace}.`)}: no ${defaultLocale} copy`);
        skipped.push(`${namespace}.`);
      }
    }

    const inSkipped = (key) => skipped.some((prefix) => key.startsWith(prefix));

    for (const key of Object.keys(source)) {
      if (inSkipped(key)) {
        continue;
      }

      if (!Object.hasOwn(target, key)) {
        problems.push(`${at(locale, key)}: ${key}: missing, ${defaultLocale} has it`);
        continue;
      }

      const expected = compiled[defaultLocale][key];
      const actual = compiled[locale][key];

      // Empty or not parsing: reported already.
      if (expected === undefined || actual === undefined) {
        continue;
      }

      const expectedUses = argumentUses(expected);
      const actualUses = argumentUses(actual);
      const differing = [...new Set([...expectedUses.keys(), ...actualUses.keys()])]
        .toSorted(byCodeUnit)
        .filter((name) => useOf(expectedUses, name) !== useOf(actualUses, name))
        .map(
          (name) =>
            `${name} ${defaultLocale} ${useOf(expectedUses, name)}, ${locale} ${useOf(actualUses, name)}`,
        );

      if (differing.length > 0) {
        problems.push(`${at(locale, key)}: ${key}: ICU arguments differ: ${differing.join('; ')}`);
      }

      for (const problem of pluralProblems(locale, expected, actual)) {
        problems.push(`${at(locale, key)}: ${key}: ${problem}`);
      }
    }

    for (const key of Object.keys(target)) {
      if (!Object.hasOwn(source, key) && !inSkipped(key)) {
        problems.push(`${at(locale, key)}: ${key}: not in ${defaultLocale}`);
      }
    }
  }

  return problems;
}

/** Checks one catalog in every locale and writes its types; the number of its keys. */
function compileCatalog(catalog) {
  const { read, fileOf, outputFile, source: sourceName, name, doc, dates } = catalog;
  const problems = [];
  const at = (locale, key) => fromRoot(fileOf(locale, key));
  const compiled = {};
  const byLocale = Object.fromEntries(locales.map((locale) => [locale, {}]));
  const texts = Object.fromEntries(locales.map((locale) => [locale, read(locale)]));

  for (const locale of locales) {
    for (const [key, text] of Object.entries(texts[locale])) {
      // Every part of every key is kebab-case; the other locales' keys are the same.
      if (locale === defaultLocale) {
        const parts = key.split('.').filter((part) => !KEBAB_PART.test(part));

        if (parts.length > 0) {
          problems.push(`${at(locale, key)}: ${key}: not kebab-case (${parts.join(', ')})`);
        }
      }

      if (text.trim() === '') {
        problems.push(`${at(locale, key)}: ${key}: empty`);
        continue;
      }

      if (/[{,]\s*offset\s*:/.test(text)) {
        problems.push(
          `${at(locale, key)}: ${key}: \`offset\` isn't supported, write the case out instead`,
        );
        continue;
      }

      try {
        const result = compile(text);
        const styles = unknownStyles(result);

        if (styles.length > 0) {
          problems.push(`${at(locale, key)}: ${key}: unknown style ${styles.join(', ')}`);
        }

        for (const problem of missingPluralCases(locale, result)) {
          problems.push(`${at(locale, key)}: ${key}: ${problem}`);
        }

        const dated = [...argumentTypes(result, new Map())]
          .filter(([, types]) => types.has('Date'))
          .map(([argument]) => argument);

        if (!dates && dated.length > 0) {
          problems.push(
            `${at(locale, key)}: ${key}: {${dated.join('}, {')}} is a date: format it and pass the text`,
          );
        }

        byLocale[locale][key] = result;

        if (locale === defaultLocale) {
          compiled[key] = result;
        }
      } catch (error) {
        problems.push(
          `${at(locale, key)}: ${key}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  problems.push(...compareLocales(catalog, texts, byLocale));

  if (problems.length > 0) {
    throw Object.assign(new Error(problems.join('\n')), { problems });
  }

  const lines = Object.keys(compiled)
    .toSorted()
    .map((key) => {
      const args = argumentTypes(compiled[key], new Map());
      const body = [...args]
        .map(([argument, types]) => `${argument}: ${[...types].join(' | ')}`)
        .join('; ');

      return `  '${key}': ${args.size > 0 ? `{ ${body} }` : 'never'};`;
    });

  // An addition to the engine's interface (declaration merging), not one of its own: the keys
  // of several owners add up. A module, so the `declare module` adds to the engine's.
  const source = [
    `// Generated by i18n-messages from ${sourceName}; do not edit.`,
    '',
    // Only where a rich text needs it: an unused import fails the type check.
    ...(lines.some((line) => line.includes('Tag'))
      ? [`import type { Tag } from '${engineName}';`]
      : ['export {};']),
    '',
    `declare module '${engineName}' {`,
    `  /** ${doc} */`,
    `  interface ${name} {`,
    ...lines.map((line) => `  ${line}`),
    '  }',
    '}',
    '',
  ].join('\n');

  writeIfChanged(outputFile, source);

  return { count: lines.length, byLocale };
}

/**
 * Writes `file` unless it already says `source`, so a watching bundler doesn't rebuild for nothing.
 * Through a temporary file and a rename: the package's build and typecheck run this script at the
 * same time (turbo starts both at once), and a `tsc` reading a file the other one is rewriting saw
 * it cut short and cached a dist whose MessageValues lacked keys.
 */
function writeIfChanged(file, source) {
  mkdirSync(path.dirname(file), { recursive: true });

  let current = '';

  try {
    current = readFileSync(file, 'utf8');
  } catch {
    // Not written yet.
  }

  if (current !== source) {
    const temporary = `${file}.${process.pid}.tmp`;

    writeFileSync(temporary, source);
    renameSync(temporary, file);
  }
}

/** Every file under `directory`, relative to it. */
function filesUnder(directory) {
  try {
    return readdirSync(directory, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(directory, path.join(entry.parentPath, entry.name)));
  } catch {
    return [];
  }
}

/**
 * The browser's texts: a module per key (dist/keys/<ns>/<…>.js) whose default export is its
 * compiled text in each locale, and a module per group of keys (dist/groups/<ns>/<…>.js,
 * every object of the catalog) exporting its keys' texts. Pure data: loader.cjs makes each
 * key a module names a pure call that registers it, `message('test.title', texts)`,
 * so a bundler drops the texts of an export no page uses with it. dist/keys.json lists the
 * keys and groups for the loader. Plain JavaScript beside tsc's output, not type-checked.
 */
function writeBrowserModules(byLocale, catalogLocales) {
  const keys = Object.keys(byLocale[defaultLocale]).toSorted();
  const groups = new Map();
  const written = { keys: new Set(), groups: new Set() };

  for (const key of keys) {
    const parts = key.split('.');
    const file = `${parts.join('/')}.js`;
    // Every locale has every key: compileCatalog fails on one missing.
    const texts = catalogLocales.map((locale) => byLocale[locale][key]);

    writeIfChanged(
      path.join(catalogDirectory, 'keys', file),
      `// ${key}: ${catalogLocales.join(', ')}\nexport default ${JSON.stringify(texts)};\n`,
    );
    written.keys.add(file);

    for (let depth = 1; depth < parts.length; depth++) {
      const group = parts.slice(0, depth).join('.');

      groups.set(group, [...(groups.get(group) ?? []), key]);
    }
  }

  for (const [group, members] of groups) {
    const parts = group.split('.');
    const file = `${parts.join('/')}.js`;
    const up = '../'.repeat(parts.length);
    const lines = members.map(
      (key, index) => `import t${index} from '${up}keys/${key.split('.').join('/')}.js';`,
    );
    const entries = members.map((key, index) => `  ${JSON.stringify(key)}: t${index},`);

    writeIfChanged(
      path.join(catalogDirectory, 'groups', file),
      `${lines.join('\n')}\n\nexport default {\n${entries.join('\n')}\n};\n`,
    );
    written.groups.add(file);
  }

  for (const kind of ['keys', 'groups']) {
    for (const file of filesUnder(path.join(catalogDirectory, kind))) {
      // A `.tmp` is the other run's file on its way to its name (writeIfChanged).
      if (!written[kind].has(file) && !file.endsWith('.tmp')) {
        // `force`: the other run of this script may have removed it already.
        rmSync(path.join(catalogDirectory, kind, file), { force: true });
      }
    }
  }

  writeIfChanged(
    path.join(catalogDirectory, 'keys.json'),
    `${JSON.stringify({ keys, groups: [...groups.keys()].toSorted(byCodeUnit) })}\n`,
  );
}

/**
 * Each locale's whole UI catalog, the namespaces' files joined under their names:
 * catalogs/<locale>.json (not in git), which the app's server translator imports. And
 * catalogs/index.mjs, every locale's under its code, so that a package can reach the app's
 * catalog without code of the app's (`withI18n` of @jobber-space/i18n-next aliases a name to it).
 */
function writeCatalogs(catalogLocales) {
  // A locale's code isn't always a name JavaScript takes (`pt-BR`): a binding by its place.
  writeIfChanged(
    path.join(catalogDirectory, 'catalogs', 'index.mjs'),
    [
      "// Generated by i18n-messages: every locale's catalog, for the server's translator; do not edit.",
      '',
      ...catalogLocales.map(
        (locale, index) => `import catalog${index} from './${locale}.json' with { type: 'json' };`,
      ),
      '',
      'export default {',
      ...catalogLocales.map((locale, index) => `  '${locale}': catalog${index},`),
      '};',
      '',
    ].join('\n'),
  );

  for (const locale of catalogLocales) {
    // The pseudo-locale's is the default one's, each text written as it writes them.
    const pseudo = locale === pseudoLocale;
    const catalog = pseudo
      ? mapTexts(joinedCatalog(defaultLocale), pseudoText)
      : joinedCatalog(locale);

    writeIfChanged(
      path.join(catalogDirectory, 'catalogs', `${locale}.json`),
      `${JSON.stringify(catalog, null, 2)}\n`,
    );
  }

  // A locale written before and not now: the pseudo-locale of a `next dev` before a build.
  for (const file of filesUnder(path.join(catalogDirectory, 'catalogs'))) {
    if (file.endsWith('.json') && !catalogLocales.includes(path.basename(file, '.json'))) {
      rmSync(path.join(catalogDirectory, 'catalogs', file), { force: true });
    }
  }
}

/** A locale's whole UI catalog, the namespaces' files joined under their names. */
function joinedCatalog(locale) {
  return Object.fromEntries(
    Object.entries(namespaceFiles(locale)).map(([namespace, file]) => [
      namespace,
      JSON.parse(readFileSync(file, 'utf8')),
    ]),
  );
}

/** A JSON tree of texts with each text mapped by `map`. */
function mapTexts(node, map) {
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      typeof value === 'string' ? map(value) : mapTexts(value, map),
    ]),
  );
}

/** The locales as a type, written out: a generated file imports no other, whose extension is the project's to choose. */
const localeUnion = () => locales.map((locale) => `'${locale}'`).join(' | ');

/**
 * The catalogs of every locale as code, `Record<…, Messages>` by the default one's shape: the
 * package's own `tsc` builds it, so no JSON is imported, copied or exported.
 */
function catalogSource(byLocale) {
  // A locale's code isn't always a name JavaScript takes (`pt-BR`): a binding by its place.
  return [
    ...byLocale.map(
      (catalog, index) => `const catalog${index} = ${JSON.stringify(catalog, null, 2)};\n`,
    ),
    "/** The catalog's shape, the default locale's. */",
    'export type Messages = typeof catalog0;',
    '',
    "/** Every locale's whole catalog. */",
    `export const catalogs: Record<${localeUnion()}, Messages> = {`,
    ...locales.map((locale, index) => `  '${locale}': catalog${index},`),
    '};',
  ];
}

/** A Node app's translator as code, over its whole catalog. */
function writeTranslator() {
  writeIfChanged(
    path.join(root, 'src/generated/translator.ts'),
    [
      "// Generated by i18n-messages: the app's translator, over its texts and its dependencies'; do not edit.",
      `import { translatorFor } from '${engineName}/translator';`,
      '',
      ...catalogSource(locales.map(joinedCatalog)),
      '',
      "/** Translates in a locale: `createTranslator('…')('errors.not-found')`. */",
      'export const createTranslator = translatorFor(catalogs);',
      '',
    ].join('\n'),
  );
}

/** The letters' translator as code, in the package that owns them. */
function writeMailTranslator() {
  writeIfChanged(
    path.join(root, 'src/generated/mail-translator.ts'),
    [
      "// Generated by i18n-messages: the letters' translator, over messages/mail/; do not edit.",
      `import { mailTranslatorFor } from '${engineName}/mail-translator';`,
      '',
      ...catalogSource(
        locales.map((locale) =>
          JSON.parse(readFileSync(path.join(mailDirectory(), `${locale}.json`), 'utf8')),
        ),
      ),
      '',
      "/** Translates a letter in its reader's locale: `createMailTranslator('…', { timeZone })`. */",
      'export const createMailTranslator = mailTranslatorFor(catalogs);',
      '',
    ].join('\n'),
  );
}

/** The project's locales as code. */
function writeLocales() {
  const list = locales.map((locale) => `'${locale}'`).join(', ');

  writeIfChanged(
    path.join(root, 'src/generated/locales.ts'),
    [
      '// Generated by i18n-messages from "locales" of "i18n" in package.json; do not edit.',
      '',
      `export const locales = [${list}] as const;`,
      '',
      'export type Locale = (typeof locales)[number];',
      '',
      `export const defaultLocale: Locale = '${defaultLocale}';`,
      '',
      'export function isLocale(value: unknown): value is Locale {',
      '  return (locales as readonly unknown[]).includes(value);',
      '}',
      '',
    ].join('\n'),
  );
}

/** Compiles the owner `useOwner` set: its types, and an app's catalog. */
function run(owner) {
  if (catalogDirectory) {
    // A Next app's are @jobber-space/i18n-next/locales: a file of an earlier version would go stale.
    rmSync(path.join(root, 'src/generated/locales.ts'), { force: true });
  } else {
    writeLocales();
  }

  // `"i18n": {}`: a package that asks for the locales alone.
  if (sources.length === 0 && !isApp(owner)) {
    return locales.join(', ');
  }

  const present = catalogs.filter((catalog) => catalog.present());

  if (present.length === 0) {
    throw new Error(`compile-messages: no texts for ${fromRoot(root)}`);
  }

  const counts = present.map((catalog) => {
    const { count, byLocale } = compileCatalog(catalog);

    if (catalog.name === 'MessageValues' && catalogDirectory) {
      const catalogLocales = pseudoLocale ? [...locales, pseudoLocale] : locales;

      if (pseudoLocale) {
        byLocale[pseudoLocale] = Object.fromEntries(
          Object.entries(readUiCatalog(defaultLocale)).map(([key, text]) => [
            key,
            compile(pseudoText(text)),
          ]),
        );
      }

      writeCatalogs(catalogLocales);
      writeBrowserModules(byLocale, catalogLocales);

      return `${count} ${catalog.name}${pseudoLocale ? `, and ${pseudoLocale}` : ''}`;
    }

    if (catalog.name === 'MessageValues' && isApp(owner)) {
      writeTranslator();
    }

    // A Next app sends no letters of its own: their translator would go to its pages.
    if (catalog.name === 'MailMessageValues' && !catalogDirectory) {
      writeMailTranslator();
    }

    return `${count} ${catalog.name}`;
  });

  return counts.join(', ');
}

/**
 * Who to compile: every owner with `workspace` (a watcher under `pnpm dev`), else the package in
 * the folder it runs for (an owner's own scripts: `i18n-messages`; an app's next.config.ts).
 */
function chosenOwners(workspace) {
  if (workspace) {
    return owners;
  }

  const directory = startDirectory;
  const owner = owners.find((candidate) => realpathSync(candidate.directory) === directory);

  if (!owner) {
    throw new Error(
      `compile-messages: ${fromRoot(directory)} has no "i18n" in its package.json ("messages" for a folder of texts, "app": true for a Node app)`,
    );
  }

  return [owner];
}

/** Fails on a wrong setting anywhere in the workspace: unread, it would take its texts away quietly. */
function checkSettings() {
  const members = new Map(
    [rootPackage, ...packages.values()].filter(Boolean).map((member) => [member.directory, member]),
  );
  const problems = [...members.values()].flatMap(settingsProblems);

  if (problems.length > 0) {
    throw new Error(
      `compile-messages: ${problems.length} problem(s)\n${problems.map((problem) => `  ${problem}`).join('\n')}`,
    );
  }
}

/**
 * Compiles each owner; a line per owner. One that fails doesn't stop the others: the error lists
 * every owner's problems, each once. The packages go before the apps: an app's catalog holds its
 * dependencies' texts, so it meets their problems again, and they are named under their owner.
 */
function runAll(list, { pseudo = false } = {}) {
  const lines = [];
  const failed = [];
  const reported = new Set();

  for (const owner of list.toSorted((a, b) => Number(isApp(a)) - Number(isApp(b)))) {
    try {
      useOwner(owner);
      // An app's catalog alone has the browser's texts and the server's catalogs it is for.
      pseudoLocale = pseudo && isNextApp(owner) ? pseudoLocaleOf(defaultLocale) : null;
      lines.push(`${owner.manifest.name}: ${run(owner)}`);
    } catch (error) {
      const problems =
        error instanceof Error && Array.isArray(error.problems)
          ? error.problems
          : [
              (error instanceof Error ? error.message : String(error)).replace(
                /^compile-messages: /,
                '',
              ),
            ];
      const fresh = problems.filter((problem) => !reported.has(problem));

      for (const problem of fresh) {
        reported.add(problem);
      }

      failed.push(
        fresh.length > 0
          ? `${owner.manifest.name}: ${fresh.length} problem(s)\n${fresh.map((problem) => `  ${problem}`).join('\n')}`
          : `${owner.manifest.name}: the problems above`,
      );
    }
  }

  if (failed.length > 0) {
    throw new Error(`compile-messages: ${reported.size} problem(s)\n${failed.join('\n')}`);
  }

  return lines.join('\n');
}

/** The folders of texts an owner is made of that can change: its own, and an app's dependencies' in the workspace. */
function watchedDirectories(list) {
  const directories = new Set();

  for (const owner of list) {
    const own = hasTexts(owner) ? [owner] : [];
    const joined = isApp(owner) ? [...own, ...dependenciesOf(owner).filter(hasTexts)] : own;

    for (const source of joined) {
      const { directory } = sourceOf(source);

      // An installed package's texts change only with its version, which restarts the app.
      if (isOfWorkspace(source) && existsSync(directory)) {
        directories.add(directory);
      }
    }
  }

  return [...directories];
}

/**
 * Checks the texts of the owner in `root` (every owner of its workspace with `workspace`) and
 * writes its files: a line per owner. Throws with every problem.
 */
export function compileMessages({
  root: directory = process.cwd(),
  workspace = false,
  pseudoLocale: pseudo = false,
} = {}) {
  useWorkspace(directory);
  checkSettings();

  return runAll(chosenOwners(workspace), { pseudo });
}

/**
 * The same, and again on every change of the texts they are made of; the function it returns stops
 * watching. A setting it can't use throws at once; a run that fails goes to `failed`, and the next
 * change runs it again.
 */
export function watchMessages(
  { root: directory = process.cwd(), workspace = false, pseudoLocale: pseudo = false } = {},
  { compiled = console.log, failed = console.error } = {},
) {
  useWorkspace(directory);
  checkSettings();

  const directories = watchedDirectories(chosenOwners(workspace));
  let timer;

  const rerun = () => {
    try {
      compiled(compileMessages({ root: directory, workspace, pseudoLocale: pseudo }));
    } catch (error) {
      failed(error instanceof Error ? error.message : String(error));
    }
  };

  // It watches before the first run, so that a text saved while that run reads the files compiles
  // again; after it, such a change was lost until the next one.
  const watchers = directories.map((folder) =>
    watch(folder, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(rerun, 100);
    }),
  );

  rerun();

  return () => {
    clearTimeout(timer);

    for (const watcher of watchers) {
      watcher.close();
    }
  };
}

/**
 * What a Next app's bundler needs of its texts: the project's locales, the folder of its catalog
 * (absolute; none for a package that isn't a Next app), the installed packages whose texts it shows,
 * which the bundler compiles as its own, and the code of its pseudo-locale.
 */
export function describeOwner(directory = process.cwd()) {
  useWorkspace(directory);
  checkSettings();

  const [owner] = chosenOwners(false);
  const catalog = isNextApp(owner) ? path.join(owner.directory, CATALOG) : undefined;
  const dependencies = dependenciesOf(owner);
  const named = localesOf(owner, dependencies);

  return {
    name: owner.manifest.name,
    locales: named,
    catalog,
    transpilePackages: dependencies
      .filter((dependency) => hasTexts(dependency) && !isOfWorkspace(dependency))
      .map((dependency) => dependency.manifest.name),
    // An app's alone, as it is written only into an app's catalog.
    pseudoLocale: catalog ? pseudoLocaleOf(named[0]) : undefined,
  };
}

/** `codeKey` of the engine (src/codes.ts), for the code a source spells as a key. */
function codeKeyOf(code) {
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
    .join('.');
}

/** A module of code, by its extension: `.ts`, `.tsx`, `.mjs`, `.cjs`, `.jsx` … */
const CODE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/;

/** The folders a package's own code is never in: what is installed, built or generated. */
const NOT_SOURCE = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'generated']);

/** Every module of code under `directory`, but in hidden folders (`.next`, `.i18n`) and NOT_SOURCE. */
function codeFiles(directory, into = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.') && !NOT_SOURCE.has(entry.name)) {
        codeFiles(file, into);
      }
    } else if (entry.isFile() && CODE_FILE.test(entry.name)) {
      into.push(file);
    }
  }

  return into;
}

/**
 * What a package's code names, as the loader reads it: `keys`, every string written in an
 * expression, which is a key or a group of them (`'orders.statuses'`, `enumKey`'s), and
 * `prefixes`, the beginnings that take every key after them: a template's text before its first
 * `${` (`` `orders.statuses.${status}` ``) and a string ending with a dot (`'errors.' + code`). A
 * string `codeKey` is given counts as the key it spells.
 */
function namedIn(directory) {
  const keys = new Set();
  const prefixes = new Set();

  for (const file of codeFiles(directory)) {
    const parsed = literalsOf(readFileSync(file, 'utf8'), file);

    for (const { node, ofCodeKey } of parsed?.found ?? []) {
      const spell = (text) => (ofCodeKey ? codeKeyOf(text) : text);

      if (node.type === 'StringLiteral') {
        const text = spell(node.value);

        (text.endsWith('.') ? prefixes : keys).add(text);
      } else {
        const head = spell(node.quasis[0].value.cooked ?? '');

        // Without a dot it names no group: `${namespace}.title`, a class name.
        if (head.includes('.')) {
          prefixes.add(head);
        }
      }
    }
  }

  return { keys, prefixes };
}

/** Whether `key` is named: itself, a group it is in, or a beginning it starts with. */
function isNamed(key, { keys, prefixes }) {
  const parts = key.split('.');

  for (let depth = 1; depth <= parts.length; depth++) {
    if (keys.has(parts.slice(0, depth).join('.'))) {
      return true;
    }
  }

  return [...prefixes].some((prefix) => key.startsWith(prefix));
}

/** An owner's own keys in the default locale, each with its file: its UI texts, then its letters. */
function ownKeys(owner) {
  const directory = sourceOf(owner).directory;
  const found = [];
  const ui = path.join(directory, defaultLocale);

  if (existsSync(ui)) {
    for (const file of readdirSync(ui)
      .filter((entry) => entry.endsWith('.json'))
      .toSorted()) {
      const texts = flatten(
        JSON.parse(readFileSync(path.join(ui, file), 'utf8')),
        `${path.basename(file, '.json')}.`,
        {},
      );

      found.push(...Object.keys(texts).map((key) => ({ key, file: path.join(ui, file) })));
    }
  }

  const mail = path.join(directory, 'mail', `${defaultLocale}.json`);

  if (existsSync(mail)) {
    const texts = flatten(JSON.parse(readFileSync(mail, 'utf8')), '', {});

    found.push(...Object.keys(texts).map((key) => ({ key, file: mail })));
  }

  return found;
}

/**
 * The keys of the owner in `root` (every owner of its workspace with `workspace`) that no source
 * names: neither its own code nor that of a package of the workspace that depends on it. Only its
 * own texts: an app's catalog joins others', which their owners answer for. Nothing is written.
 */
export function unusedMessages({ root: directory = process.cwd(), workspace = false } = {}) {
  useWorkspace(directory);
  checkSettings();

  const chosen = chosenOwners(workspace).filter(hasTexts);

  if (!workspace && chosen.length === 0) {
    throw new Error(
      `compile-messages: ${fromRoot(startDirectory)} has no texts of its own ("messages" of "i18n" in its package.json)`,
    );
  }

  const members = [...packages.values()];
  const dependenciesByPackage = new Map(
    members.map((member) => [
      member,
      new Set(dependenciesOf(member).map((dependency) => dependency.manifest.name)),
    ]),
  );
  const named = new Map();
  const namedBy = (member) => {
    if (!named.has(member.directory)) {
      named.set(member.directory, namedIn(member.directory));
    }

    return named.get(member.directory);
  };
  const unused = [];

  for (const owner of chosen) {
    useOwner(owner);

    const readers = members
      .filter(
        (member) =>
          member.directory === owner.directory ||
          dependenciesByPackage.get(member).has(owner.manifest.name),
      )
      .map(namedBy);

    for (const { key, file } of ownKeys(owner)) {
      if (!readers.some((reader) => isNamed(key, reader))) {
        unused.push({ owner: owner.manifest.name, key, file: fromRoot(file) });
      }
    }
  }

  return unused;
}
