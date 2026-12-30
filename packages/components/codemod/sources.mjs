/* What the codemods share: an app's files, its imports from the kit and the tags in its JSX. */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** `import { a, type B, c as d } from '<entry>';` and `import type { … } from …`. */
export function importsOf(source, entry) {
  const pattern = new RegExp(
    `import\\s+(type\\s+)?\\{([^}]*)\\}\\s+from\\s+['"]${entry.replaceAll('/', '\\/')}['"];?\\n?`,
    'g',
  );

  return [...source.matchAll(pattern)].map((match) => ({
    text: match[0],
    names: match[2]
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const typeOnly = Boolean(match[1]) || part.startsWith('type ');
        const [imported, local = imported] = part.replace(/^type\s+/, '').split(/\s+as\s+/);

        return { imported, local, typeOnly };
      }),
  }));
}

function specifiers(names) {
  return names.map(({ imported, local }) =>
    imported === local ? imported : `${imported} as ${local}`,
  );
}

export function importLine(names, from) {
  const list = specifiers;
  const values = names.filter((name) => !name.typeOnly);
  const types = names.filter((name) => name.typeOnly);
  let lines = '';

  if (values.length > 0) {
    lines += `import { ${list(values).join(', ')} } from '${from}';\n`;
  }

  if (types.length > 0) {
    lines += `import type { ${list(types).join(', ')} } from '${from}';\n`;
  }

  return lines;
}

/**
 * A tag's attributes from just after its name: the index of its `>` or `/>`, past braces, quotes
 * and comments, and where each attribute written outside braces stands, its value included.
 */
export function tagAt(text, from) {
  const attributes = new Map();
  let depth = 0;
  let quote = '';
  let last;

  const finish = (end) => {
    if (last) {
      last.to = end;
    }

    return { end, attributes };
  };

  for (let index = from; index < text.length; index += 1) {
    const char = text[index];

    if (quote) {
      if (char === quote && text[index - 1] !== '\\') {
        quote = '';
      }
    } else if (char === '/' && (text[index + 1] === '*' || text[index + 1] === '/')) {
      // An apostrophe in a comment opens no string.
      const end =
        text[index + 1] === '*' ? text.indexOf('*/', index + 2) + 1 : text.indexOf('\n', index);

      if (end <= 0) {
        break;
      }

      index = end;
    } else if (char === '"' || char === "'" || (char === '`' && depth > 0)) {
      quote = char;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
    } else if (depth === 0 && (char === '>' || (char === '/' && text[index + 1] === '>'))) {
      return finish(index);
    } else if (depth === 0 && /\s/.test(text[index - 1] ?? '') && /[\w-]/.test(char)) {
      finish(index);
      last = { from: index, to: index };
      attributes.set(/^[\w-]+/.exec(text.slice(index))[0], last);
    }
  }

  return finish(text.length);
}

/** The scripts and stylesheets under `dir`, without dependencies and builds. */
export function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.next', 'dist', '.git'].includes(name)) {
      continue;
    }

    const path = join(dir, name);

    if (statSync(path).isDirectory()) {
      yield* files(path);
    } else if (/\.(m?[jt]sx?|css)$/.test(name)) {
      yield path;
    }
  }
}
