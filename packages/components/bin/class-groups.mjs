/*
 * The theme's size namespaces as `cn` takes them: shared by scripts/bridge.mjs, which writes the
 * kit's codemod/cn.config.mjs, and `jobber-theme`, which writes an app's with its own tokens.
 */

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
function names(keys, namespace) {
  return keys
    .filter((key) => key.startsWith(`${namespace}-`) && !key.includes('--'))
    .map((key) => key.slice(namespace.length + 1));
}

/** The class groups of the theme's keys, as cn's `extend` takes them. */
export function classGroups(keys) {
  const found = {};

  for (const [namespace, utilities] of Object.entries(groups)) {
    const values = names(keys, namespace);

    if (values.length === 0) {
      continue;
    }

    for (const utility of utilities) {
      found[utility] = [...(found[utility] ?? []), { [utility]: values }];
    }
  }

  // A background image joins `bg-image`, not the utility's name: cn would take an unknown `bg-*`
  // for a colour, and `bg-surface-brand bg-brand-glow` would lose the panel's colour under its glow.
  found['bg-image'] = [{ bg: names(keys, 'background-image') }];

  return found;
}

/** The config's module, after the comment that says where it comes from. */
export function cnConfigModule(comment, keys) {
  return `${comment}\nexport default ${JSON.stringify({ extend: { classGroups: classGroups(keys) } }, null, 2)};\n`;
}
