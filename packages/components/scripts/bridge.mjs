/*
 * Writes src/styles/bridge.css and codemod/cn.config.mjs from the manifest (src/styles/tokens.ts).
 * Run after a build (`pnpm --filter @jobber-space/components bridge`); test/bridge.test.mjs holds
 * the files and the generator the same.
 */
import { readFileSync, writeFileSync } from 'node:fs';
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

/*
 * What only Tailwind can offer, or what its own utilities would win over as a class: the looks the
 * components share are classes a layer below (src/styles/shared/), and these three can't be.
 */

/** The safe-area family: each name and the side of the screen each of its properties keeps clear. */
const safeArea = {
  pt: { 'padding-top': 'top' },
  pr: { 'padding-right': 'right' },
  pb: { 'padding-bottom': 'bottom' },
  pl: { 'padding-left': 'left' },
  px: { 'padding-right': 'right', 'padding-left': 'left' },
  py: { 'padding-top': 'top', 'padding-bottom': 'bottom' },
  p: {
    'padding-top': 'top',
    'padding-right': 'right',
    'padding-bottom': 'bottom',
    'padding-left': 'left',
  },
  top: { top: 'top' },
  right: { right: 'right' },
  bottom: { bottom: 'bottom' },
  left: { left: 'left' },
};

/** `pt-safe` and `pt-safe-*`, and the same of each name. */
function safeAreaCss() {
  return Object.entries(safeArea)
    .flatMap(([name, sides]) => {
      const rule = (suffix, value) =>
        `@utility ${name}-safe${suffix} {\n${Object.entries(sides)
          .map(([property, side]) => `  ${property}: ${value(`env(safe-area-inset-${side})`)};`)
          .join('\n')}\n}`;

      return [
        rule('', (inset) => inset),
        rule('-*', (inset) => `max(calc(var(--spacing) * --value(number)), ${inset})`),
      ];
    })
    .join('\n\n');
}

/** `container`'s declarations, from its class (src/styles/shared/container.css). */
function containerCss() {
  const css = readFileSync(new URL('../src/styles/shared/container.css', import.meta.url), 'utf8');
  const [, body] = /\n {2}\.container \{\n([\s\S]*?)\n {2}\}\n/.exec(css);

  return `@utility container {\n${body.replace(/^ {2}/gm, '')}\n}`;
}

/** The stylesheet, as the kit ships it. */
export function bridgeCss() {
  const keys = themeKeys.map(([key, token]) => `  --${key}: var(--${token});`);

  return `/*
 * The bridge between the kit's tokens and Tailwind: written by scripts/bridge.mjs from
 * src/styles/tokens.ts, never edited. It holds no token's value: each key of Tailwind's theme reads
 * the kit's custom property (tokens.css, themes/default.css), so \`rounded-md\` is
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

/*
 * \`container\`, as its class in shared/container.css: Tailwind has one of its own, whose steps by
 * breakpoint would win over the class. Here the declarations come after Tailwind's and replace them.
 */
${containerCss()}

/*
 * \`sidebar-glide\`, the sidebar's clock, as its class in shared/sidebar.css: beside
 * \`transition-[translate]\`, which sets a duration and an easing too, only a utility that sets
 * Tailwind's own variables for them keeps the sidebar's.
 */
@utility sidebar-glide {
  @apply duration-slow ease-drawer motion-reduce:transition-none;
}

/*
 * Safe-area utilities: the notch, the home indicator and the rounded corners on phones (they need
 * \`viewport-fit=cover\`, set in the root layout). For each of p, px, py, pt, pr, pb, pl, top, right,
 * bottom, left:
 *   pt-safe    exactly the inset: padding-top: env(safe-area-inset-top)
 *   pt-safe-4  the usual spacing, but never less than the inset:
 *              padding-top: max(1rem, env(safe-area-inset-top))
 * The number is on the --spacing scale, like pt-4 (pt-safe-2.5 works too). On screens without insets
 * both act as the plain value.
 */
${safeAreaCss()}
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
  margin: ['m', 'mx', 'my', 'ms', 'me', 'mt', 'mb', 'ml', 'mr'],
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
 * --size-*, --padding-*, --margin-*, --gap-*, --width-*, --container-*, --max-height-*,
 * --transition-duration-*, --opacity-*, --scale-*) aren't scales cn reads by itself, so their names join the class groups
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
