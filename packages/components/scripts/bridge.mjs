/*
 * Writes src/styles/bridge.css and codemod/cn.config.mjs from the manifest (src/styles/tokens.ts).
 * Run after a build (`pnpm --filter @jobber-space/components bridge`); test/bridge.test.mjs holds
 * the files and the generator the same.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { resets, themeKeys, variants } from '../dist/styles/tokens.js';

/** A variant's rules as `@custom-variant`'s body, `@slot` where the element's styles go. */
function variantCss(name, rules) {
  const body = rules.map(({ media, selector }) => {
    const indent = media ? '    ' : '  ';
    const rule = [
      `${indent}${selector.replaceAll('\n', `\n${indent}`)} {`,
      `${indent}  @slot;`,
      `${indent}}`,
    ].join('\n');

    return media ? `  @media ${media} {\n${rule}\n  }` : rule;
  });

  return `@custom-variant ${name} {\n${body.join('\n\n')}\n}`;
}

/** The stylesheet, as the kit ships it. */
export function bridgeCss() {
  const keys = themeKeys.map(([key, token]) => `  --${key}: var(--${token});`);

  return `/*
 * The bridge between the kit's tokens and Tailwind: written by scripts/bridge.mjs from
 * src/styles/tokens.ts, never edited. It holds no value: each key of Tailwind's theme reads the
 * kit's custom property (tokens.css, themes/default.css), so \`rounded-md\` is
 * \`border-radius: var(--radius-md)\`. \`inline reference\` writes no variable of its own, so a key
 * of the same name as its token is no loop.
 */
@theme inline reference {
${resets.map((reset) => `  --${reset}: initial;`).join('\n')}

${keys.join('\n')}
}

${Object.entries(variants)
  .map(([name, rules]) => variantCss(name, rules))
  .join('\n\n')}
`;
}

/*
 * The namespaces cn doesn't read by itself, and the utilities that read each: their names join
 * those utilities' class groups, so `h-control-md h-10` merges to `h-10`, as `p-3 p-4` does.
 */
const groups = {
  height: ['h', 'min-h', 'max-h'],
  size: ['size'],
  padding: ['p', 'px', 'py', 'ps', 'pe', 'pt', 'pb', 'pl', 'pr'],
  width: ['w', 'min-w', 'max-w'],
  container: ['w', 'min-w', 'max-w'],
  'max-height': ['max-h'],
  gap: ['gap', 'gap-x', 'gap-y'],
  'transition-duration': ['duration'],
  opacity: ['opacity'],
  scale: ['scale'],
};

/** The names of a namespace's keys: `height-control-md` → `control-md`. */
function names(namespace) {
  return themeKeys
    .map(([key]) => key)
    .filter((key) => key.startsWith(`${namespace}-`) && !key.includes('--'))
    .map((key) => key.slice(namespace.length + 1));
}

/** The class groups, as cn's `extend` takes them. */
export function classGroups() {
  const found = {};

  for (const [namespace, utilities] of Object.entries(groups)) {
    const values = names(namespace);

    if (values.length === 0) {
      continue;
    }

    for (const utility of utilities) {
      found[utility] = [...(found[utility] ?? []), { [utility]: values }];
    }
  }

  // A background image joins `bg-image`, not the utility's name: cn would take an unknown `bg-*`
  // for a colour, and `bg-surface-brand bg-brand-glow` would lose the panel's colour under its glow.
  found['bg-image'] = [{ bg: names('background-image') }];

  return found;
}

/** cn's config, as the kit ships it. */
export function cnConfig() {
  return `/*
 * For an app's \`cn build --config\` (README, "Classes in an app"): written by scripts/bridge.mjs
 * from src/styles/tokens.ts, never edited. The size namespaces of the theme (--height-*,
 * --size-*, --padding-*, --width-*, --container-*, --max-height-*, --transition-duration-*,
 * --opacity-*, --scale-*) aren't scales cn reads by itself, so their names join the class groups
 * of the utilities that read them: \`h-control-md h-10\` merges to \`h-10\`, as \`p-3 p-4\` does. A
 * background image (\`bg-brand-glow\`) joins \`bg-image\`, so it doesn't take a colour's place.
 */
export default ${JSON.stringify({ extend: { classGroups: classGroups() } }, null, 2)};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../src/styles/bridge.css', import.meta.url), bridgeCss());
  writeFileSync(new URL('../codemod/cn.config.mjs', import.meta.url), cnConfig());
}
