#!/usr/bin/env node
/*
 * Copies the kit's look into an app, to be the app's own from then on (README, "A copy of the kit's
 * look"): the CSS of the components the app uses, on the tokens, the tones and the shared classes it
 * stands on, and the names of their variants. Run it once, over the sources of every app that is to
 * share the copy:
 *
 *   node node_modules/@jobber-space/components/codemod/copy-look.mjs src --out src/look
 *
 * The components are the ones the sources import, what those draw inside, and what the form's fields
 * and the editor draw. The copy imports nothing of the kit but its `required.css`, what the parts
 * need to work, and it looks as the kit's theme does. It writes only into the folder, never over a
 * file, and lists what is left to a person.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { files } from './css.mjs';

const kit = fileURLToPath(new URL('..', import.meta.url));

const usage =
  'Usage: node node_modules/@jobber-space/components/codemod/copy-look.mjs <dir>… --out <folder>';

const specifiers = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g;

/** What a module imports, by its text. */
const importsOf = (text) => [...text.matchAll(specifiers)].map(([, specifier]) => specifier);

const read = (file) => readFileSync(file, 'utf8');

/** The folder of a package of the kit's, as the app at `from` has it installed. */
function packageOf(name, from) {
  for (let folder = path.resolve(from); ; folder = path.dirname(folder)) {
    const found = path.join(folder, 'node_modules', '@jobber-space', name);

    if (existsSync(found)) {
      return realpathSync(found);
    }

    if (folder === path.dirname(folder)) {
      return undefined;
    }
  }
}

/** The built module an import leads to in one of the kit's packages, or none for anything else. */
function resolveModule(specifier, from, packages) {
  if (specifier.startsWith('.')) {
    return path.resolve(path.dirname(from), specifier);
  }

  if (specifier.startsWith('#/')) {
    return path.join(kit, 'dist', specifier.slice(2));
  }

  const [, name, entry = ''] =
    /^@jobber-space\/(components|form|editor)(?:\/(.+))?$/.exec(specifier) ?? [];

  if (name === undefined || entry.endsWith('.css')) {
    return undefined;
  }

  const folder = packages[name];

  if (folder === undefined) {
    return undefined;
  }

  const candidates =
    name === 'components'
      ? [`dist/components/${entry}/index.js`, `dist/${entry}/index.js`]
      : [`dist/${entry}.js`, `dist/${entry}/index.js`, 'dist/index.js'];

  return candidates.map((file) => path.join(folder, file)).find((file) => existsSync(file));
}

/**
 * A component whose CSS draws a part of another that doesn't import it: the popups' shortcuts are
 * ui-sdk's parts under slots of their own, and look as Kbd does.
 */
const drawnBy = {
  'alert-dialog': 'kbd',
  dialog: 'kbd',
  drawer: 'kbd',
  popover: 'kbd',
  tooltip: 'kbd',
};

/** Every component whose parts the sources draw, themselves or through another, by its folder. */
export function componentsOf(sources, packages) {
  const components = new Set();
  const seen = new Set();
  const queue = sources.flatMap((file) =>
    importsOf(read(file)).map((specifier) =>
      specifier.startsWith('@jobber-space/') ? resolveModule(specifier, file, packages) : undefined,
    ),
  );

  while (queue.length > 0) {
    const file = queue.pop();

    if (file === undefined || seen.has(file) || !file.endsWith('.js') || !existsSync(file)) {
      continue;
    }

    seen.add(file);

    const [, component] =
      /^dist\/components\/([^/]+)\//.exec(path.relative(kit, file).replaceAll('\\', '/')) ?? [];

    if (component !== undefined) {
      components.add(component);
    }

    queue.push(...importsOf(read(file)).map((name) => resolveModule(name, file, packages)));
  }

  for (const [component, other] of Object.entries(drawnBy)) {
    if (components.has(component)) {
      components.add(other);
    }
  }

  return components;
}

/** A generated file's first line, which says never to edit it: the copy is the app's to edit. */
const generated = /^\/\* Written by scripts\/looks\.mjs[^*]*\*\/\n/;

/** A part's file of the theme in one: its share of the common looks in the place of its import. */
function whole(file) {
  return read(file)
    .replace(/^@import '\.\/required\.css';\n/m, '')
    .replace(/^@import '\.\/([\w-]+\.look\.css)';\n/m, (_, look) =>
      read(path.join(path.dirname(file), look)).replace(generated, ''),
    );
}

const layers = `/*
 * The layers in Tailwind's order: an app's own rules for an element go in \`base\`, its utilities in
 * \`utilities\`, both apart from a component's look.
 */
@layer theme, base, components, utilities;
`;

/** The parts' variants in the kit's theme, by their key in \`Variants\`: \`{ button: { size: [...] } }\`. */
async function themeVariants(components) {
  const source = read(path.join(kit, 'src/variants/theme-variants.ts'));
  const modules = new Map(
    [...source.matchAll(/import type \{ (\w+) \} from '#\/(.+)';/g)].map(([, name, file]) => [
      name,
      file,
    ]),
  );
  const variants = { tone: (await load('styles/tone.js')).tones };

  for (const [, key, name, without = ''] of source.matchAll(
    /^ {2}(\w+): (?:Omit<)?Values<typeof (\w+)>(?:, ([^>]+)>)?;$/gm,
  )) {
    const file = modules.get(name);

    if (components.has(file.split('/')[1])) {
      const left = new Set([...without.matchAll(/'(\w+)'/g)].map(([, axis]) => axis));

      variants[key] = Object.fromEntries(
        Object.entries((await load(file))[name]).filter(([axis]) => !left.has(axis)),
      );
    }
  }

  return variants;
}

const load = (file) => import(pathToFileURL(path.join(kit, 'dist', file)).href);

function variantsModule(variants) {
  const union = (values) => values.map((value) => `'${value}'`).join(' | ');
  const lines = Object.entries(variants).map(([key, axes]) =>
    Array.isArray(axes)
      ? `    ${key}: ${union(axes)};`
      : `    ${key}: {\n${Object.entries(axes)
          .map(([axis, values]) => `      ${axis}: ${union(values)};`)
          .join('\n')}\n    };`,
  );

  return `/*
 * The values each component's props take here: one for every rule in this folder's CSS. A value with
 * no rule draws nothing, and nothing says so: add and remove the two together.
 */
import '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
${lines.join('\n')}
  }
}
`;
}

/** The copy's files, by their paths in its folder, for the components and packages in use. */
export async function lookFiles(components, packages) {
  const styles = path.join(kit, 'src/styles');
  const shared = [
    ...read(path.join(styles, 'shared/index.css')).matchAll(/^@import '\.\/(.+)';/gm),
  ].map(([, name]) => name);
  // In the theme's own order: a part's rule may stand on one before it.
  const parts = [
    ...read(path.join(styles, 'styles.css')).matchAll(
      /^@import '\.\.\/components\/([^/]+)\/.+';/gm,
    ),
  ]
    .map(([, name]) => name)
    .filter((name) => components.has(name));
  const own = ['form', 'editor'].filter((name) => packages[name] !== undefined);

  const imports = (names) => names.map((name) => `@import '${name}';`).join('\n');

  return {
    'styles.css': `/*
 * The app's look: the tokens, the shared classes and every component it uses, copied from the kit's
 * theme once and the app's own since. A component that comes into use later needs its file here.
 */
${layers}
${imports(['./tokens.css', './colors.css', './tones.css', './base.css'])}

/* What the parts need to work, whatever they look like: the kit's, never copied. */
${imports(['components', ...own].map((name) => `@jobber-space/${name}/required.css`))}

${imports(shared.map((name) => `./shared/${name}`))}

${imports(parts.map((name) => `./components/${name}.css`))}
${own.length === 0 ? '' : `\n${imports(own.map((name) => `./${name}.css`))}\n`}`,
    'tailwind.css': `/* styles.css for an app on Tailwind, imported after it, with the tokens' utilities. */
${imports(['./styles.css', './bridge.css'])}
`,
    'tokens.css': read(path.join(styles, 'tokens.css')),
    'colors.css': read(path.join(styles, 'themes/default.css')),
    'tones.css': read(path.join(styles, 'tones.css')),
    'base.css': read(path.join(styles, 'base.css')),
    'bridge.css': read(path.join(styles, 'bridge.css')),
    ...Object.fromEntries(
      shared.map((name) => [
        `shared/${name}`,
        read(path.join(styles, 'shared', name)).replace(generated, ''),
      ]),
    ),
    ...Object.fromEntries(
      parts.map((name) => [
        `components/${name}.css`,
        whole(path.join(kit, `src/components/${name}/${name}.css`)),
      ]),
    ),
    ...Object.fromEntries(
      own.map((name) => [`${name}.css`, whole(path.join(packages[name], `dist/${name}.css`))]),
    ),
    'variants.ts': variantsModule(await themeVariants(components)),
  };
}

/** What a person does next, by what the sources hold. */
function notesOf(sources, out) {
  const notes = [];

  for (const file of sources) {
    const text = read(file);

    if (file.endsWith('.css')) {
      for (const [, name] of text.matchAll(
        /^@import\s+['"](@jobber-space\/(?:components|form|editor)\/[^'"]+\.css)['"]/gm,
      )) {
        const entry = /components\/(tailwind|styles)\.css$/.exec(name)?.[1];
        const relative = path
          .relative(path.dirname(file), path.join(out, `${entry}.css`))
          .replaceAll('\\', '/');

        notes.push(
          entry === undefined
            ? `${file}: take out ${name}, the copy has it`
            : `${file}: import '${relative.startsWith('.') ? relative : `./${relative}`}' in place of ${name}`,
        );
      }
    } else if (/declare module ['"]@jobber-space\/components\/variants['"]/.test(text)) {
      notes.push(
        `${file}: declares Variants already: join it with ${path.join(out, 'variants.ts')}`,
      );
    }
  }

  return notes;
}

async function main(args) {
  const at = args.indexOf('--out');
  const out = at === -1 ? undefined : args[at + 1];
  const dirs = at === -1 ? args : args.toSpliced(at, 2);

  if (out === undefined || dirs.length === 0 || dirs.some((dir) => dir.startsWith('--'))) {
    throw new Error(usage);
  }

  // Whatever is there may be an app's edits of an earlier copy.
  if (existsSync(out) && readdirSync(out).length > 0) {
    throw new Error(`${out} is not empty: the look is copied once, into a folder of its own`);
  }

  const sources = dirs.flatMap((dir) => [...files(dir)]);
  const text = sources.map(read).join('\n');
  const installed = Object.fromEntries(
    ['form', 'editor']
      .filter((name) => new RegExp(`['"]@jobber-space/${name}[/'"]`).test(text))
      .map((name) => {
        const folder = dirs.map((dir) => packageOf(name, dir)).find((found) => found !== undefined);

        if (folder === undefined) {
          throw new Error(`@jobber-space/${name} is imported and not installed`);
        }

        return [name, folder];
      }),
  );
  const packages = { components: kit, ...installed };
  const components = componentsOf(sources, packages);

  if (components.size === 0) {
    throw new Error(`no component of the kit is imported in ${dirs.join(', ')}`);
  }

  const look = await lookFiles(components, packages);

  for (const [name, css] of Object.entries(look)) {
    const file = path.join(out, name);

    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, css);
  }

  console.log(`${Object.keys(look).length} files in ${out}. Then:`);

  for (const note of notesOf(sources, out)) {
    console.log(`  ${note}`);
  }

  console.log('  Format, typecheck, and look at the pages: they are as before.');
}

// The real path: pnpm links the package into node_modules, and Node resolves the link in the URL alone.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
