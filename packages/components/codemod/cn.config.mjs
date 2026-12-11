/*
 * For an app's `cn build --config` (README, "Classes in an app"), as the kit used it before its
 * looks moved to CSS: the size namespaces theme.css uses (--height-*, --size-*,
 * --padding-*, --width-*, --container-*, --max-height-*, --gap-*, --transition-duration-*,
 * --opacity-*, --scale-*) aren't scales cn
 * reads by itself, so their names join the class groups of the utilities that read
 * them. Then `h-control-md h-10` merges to `h-10`, as `p-3 p-4` does.
 *
 * A background image (--background-image-*: `bg-brand-glow`) joins `bg-image`, not the
 * utility's name: cn would take an unknown `bg-*` for a colour, and
 * `bg-surface-brand bg-brand-glow` would lose the panel's colour under its glow.
 */
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');

/** Names declared in a namespace: `--height-control-md: …` → `control-md`. */
function names(namespace) {
  const found = [...css.matchAll(new RegExp(`--${namespace}-([a-z0-9-]+)\\s*:`, 'g'))];

  return [...new Set(found.map((match) => match[1]).filter((name) => !name.includes('--')))];
}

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

const classGroups = {};

for (const [namespace, utilities] of Object.entries(groups)) {
  const values = names(namespace);

  for (const utility of utilities) {
    classGroups[utility] = [...(classGroups[utility] ?? []), { [utility]: values }];
  }
}

classGroups['bg-image'] = [{ bg: names('background-image') }];

export default { extend: { classGroups } };
