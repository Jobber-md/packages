// A Turbopack loader (turbopack.rules in each app's next.config.ts): brings a module the
// texts it names, and only while the code naming them is used. In each module of a package that
// depends on the engine, or on a package that stands for it (`forPackages`):
//   'test.builder.title'      a UI key written as a string anywhere in an expression (a t()
//                             call, a label map's value, m('errors.…')) becomes
//                             /*#__PURE__*/__message('test.builder.title', […]), its texts
//                             inline from the catalog's keys/test/builder/title.js;
//   `skill.levels.${level}`  a template whose text before the first `${` is a group of the
//                             catalog, and 'audit-log.actions', a group written as a string of two
//                             parts or more, become /*#__PURE__*/__messages(__group0, …), every
//                             key of the group from the catalog's groups/<…>.js.
// The calls register the texts and give the string back unchanged (src/registry.ts). Being
// pure, a bundler drops them, and the texts, with an export no page uses: a page's chunks
// carry the texts of the code they run. Types, imports and property names stay as written.
// The keys and groups: each catalog's keys.json (`i18n-messages`). The owners are the
// loader's `sources` option, `[{ module, directory }]`: `directory` holds the owner's keys.json,
// keys/ and groups/, `module` how a page imports the groups (`<module>/groups/<…>.js`); without
// `module`, a page imports them by a path relative to itself.
// It is required: the engine holds no texts.
const fs = require('node:fs');
const path = require('node:path');

// Babel 8: a template literal type is a TSTemplateLiteralType of its own, so a type like
// `errors.${ErrorKey}` never reaches the TemplateLiteral branch below (Babel 7 made it a
// TemplateLiteral, and the loader put a call into the type).
const { parse } = require('@babel/parser');

const manifests = new Map();

/** An owner's keys and groups, read again when compile-messages has written them anew. */
function readManifest(directory) {
  const file = path.join(directory, 'keys.json');
  const time = fs.statSync(file).mtimeMs;
  const cached = manifests.get(file);

  if (cached && cached.time === time) {
    return cached;
  }

  const { keys, groups } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const manifest = { file, time, keys: new Set(keys), groups: new Set(groups) };

  manifests.set(file, manifest);

  return manifest;
}

/** The engine's own name. */
const ENGINE = require('./package.json').name;

const packagesOf = new Map();

/** The package a file is in: its package.json's name, dependencies and whether it owns texts. */
function packageOf(file) {
  const passed = [];
  let found = null;

  for (
    let directory = path.dirname(file);
    directory !== path.dirname(directory);
    directory = path.dirname(directory)
  ) {
    if (packagesOf.has(directory)) {
      found = packagesOf.get(directory);
      break;
    }

    passed.push(directory);

    const manifestPath = path.join(directory, 'package.json');

    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

      found = {
        name: manifest.name,
        ownsTexts: typeof manifest.i18n?.messages === 'string',
        dependencies: {
          ...manifest.peerDependencies,
          ...manifest.devDependencies,
          ...manifest.dependencies,
        },
      };
      break;
    }
  }

  for (const directory of passed) {
    packagesOf.set(directory, found);
  }

  return found;
}

/**
 * What the module's package imports the engine as: the first of `names` it depends on, so the
 * import resolves; none for the engine, a package standing for it, and one without either (a
 * library), which only happens to write something key-shaped. An installed package counts only
 * when it owns texts.
 */
function engineFor(file, names) {
  const owner = packageOf(file);

  if (
    !owner ||
    names.includes(owner.name) ||
    (file.includes(`${path.sep}node_modules${path.sep}`) && !owner.ownsTexts)
  ) {
    return undefined;
  }

  return names.find((name) => name in owner.dependencies);
}

// Quick look before parsing: a quoted string or a template that starts like a key.
const keyShaped = /['"`][a-z0-9-]+\.[a-z0-9-]/;

/** A string literal in a place that isn't an expression: a type, a module name, a property's name. */
function isNotExpression(node, parent, key) {
  switch (parent.type) {
    case 'TSLiteralType':
    case 'ImportDeclaration':
    case 'ExportNamedDeclaration':
    case 'ExportAllDeclaration':
    case 'ImportExpression':
    case 'TSImportType':
    case 'TSExternalModuleReference':
    case 'TSEnumMember':
    case 'TSModuleDeclaration':
      return key !== 'initializer';
    case 'ObjectProperty':
    case 'ObjectMethod':
    case 'ClassProperty':
    case 'ClassMethod':
    case 'TSPropertySignature':
    case 'TSMethodSignature':
      return key === 'key' && !parent.computed;
    case 'MemberExpression':
    case 'OptionalMemberExpression':
      return key === 'property';
    case 'ImportSpecifier':
    case 'ExportSpecifier':
      return true;
    default:
      return false;
  }
}

function visit(node, parent, key, found) {
  if (!node || typeof node.type !== 'string') {
    return;
  }

  if (node.type === 'StringLiteral' && parent && !isNotExpression(node, parent, key)) {
    found.push({ node, inJsxAttribute: parent.type === 'JSXAttribute' });
  } else if (node.type === 'TemplateLiteral' && node.expressions.length > 0) {
    found.push({ node, inJsxAttribute: false });
  }

  for (const child of Object.keys(node)) {
    if (
      child === 'loc' ||
      child === 'start' ||
      child === 'end' ||
      child === 'leadingComments' ||
      child === 'trailingComments' ||
      child === 'innerComments' ||
      child === 'extra'
    ) {
      continue;
    }

    const value = node[child];

    if (Array.isArray(value)) {
      for (const item of value) {
        visit(item, node, child, found);
      }
    } else if (value && typeof value.type === 'string') {
      visit(value, node, child, found);
    }
  }
}

/**
 * How the module at `from` imports a group's texts: through the owner's `module` name, or, with
 * none, by a path relative to it (Turbopack doesn't take an absolute one).
 */
function groupPath(owner, name, from) {
  const file = `groups/${name.split('.').join('/')}.js`;

  if (owner.module) {
    return `${owner.module}/${file}`;
  }

  const relative = path.relative(path.dirname(from), path.join(owner.directory, file));

  return relative.startsWith('.') ? relative.split(path.sep).join('/') : `./${relative}`;
}

const texts = new Map();

/**
 * A key's three compiled texts as written in its owner's module (keys/), a JSON array. The
 * texts go into the page's module, not through an import, so `depend` tells the bundler about
 * the file: compile-messages rewrites it, and not keys.json, when only a text changes.
 */
function textsOf(owner, key, depend) {
  const file = path.join(owner.directory, 'keys', `${key.split('.').join('/')}.js`);

  depend(file);

  const time = fs.statSync(file).mtimeMs;
  const cached = texts.get(file);

  if (cached && cached.time === time) {
    return cached.json;
  }

  const source = fs.readFileSync(file, 'utf8');
  const json = source.slice(
    source.indexOf('export default ') + 'export default '.length,
    source.lastIndexOf(';'),
  );

  texts.set(file, { time, json });

  return json;
}

function load(source, standing) {
  if (!keyShaped.test(source)) {
    return source;
  }

  const options = typeof this.getOptions === 'function' ? this.getOptions() : {};
  const engine = engineFor(this.resourcePath, [...standing, ...(options.packages ?? []), ENGINE]);

  if (!engine) {
    return source;
  }

  if (!Array.isArray(options.sources)) {
    throw new Error(
      "i18n loader: no `sources`. The app's next.config.ts passes its catalog: { sources: [{ module, directory }] } (README.md).",
    );
  }

  const owners = options.sources.map((owner) => {
    const manifest = readManifest(owner.directory);

    this.addDependency(manifest.file);

    return { ...owner, ...manifest };
  });
  const ownerOfKey = (key) => owners.find((owner) => owner.keys.has(key));
  const ownerOfGroup = (group) => owners.find((owner) => owner.groups.has(group));
  const extension = path.extname(this.resourcePath);
  const plugins = ['decorators-legacy'];

  if (extension === '.ts' || extension === '.tsx' || extension === '.mts') {
    plugins.push('typescript');
  }

  if (extension !== '.ts' && extension !== '.mts') {
    plugins.push('jsx');
  }

  let ast;

  try {
    ast = parse(source, { sourceType: 'module', plugins, errorRecovery: true });
  } catch {
    // Not ours to report: the bundler's own parse fails on the same source.
    return source;
  }

  const found = [];

  visit(ast.program, null, null, found);

  const imports = new Map();
  const binding = (specifier, prefix) => {
    if (!imports.has(specifier)) {
      imports.set(specifier, `__${prefix}${imports.size}`);
    }

    return imports.get(specifier);
  };
  const edits = [];

  for (const { node, inJsxAttribute } of found) {
    const original = source.slice(node.start, node.end);
    let call = null;

    const keyOwner = node.type === 'StringLiteral' ? ownerOfKey(node.value) : undefined;
    const groupOwner =
      node.type === 'StringLiteral' && node.value.includes('.')
        ? ownerOfGroup(node.value)
        : undefined;

    if (keyOwner) {
      // The texts inline, not a module of their own: a module per key costs a bundler's
      // wrapper and an import each, more than most texts weigh.
      call = `/*#__PURE__*/__message(${original}, ${textsOf(keyOwner, node.value, (file) => this.addDependency(file))})`;
    } else if (groupOwner) {
      call = `/*#__PURE__*/__messages(${binding(groupPath(groupOwner, node.value, this.resourcePath), 'group')}, ${original})`;
    } else if (node.type === 'TemplateLiteral') {
      const head = node.quasis[0].value.cooked ?? '';
      const prefix = head.endsWith('.') ? head.slice(0, -1) : null;
      const owner = prefix ? ownerOfGroup(prefix) : undefined;

      if (owner) {
        call = `/*#__PURE__*/__messages(${binding(groupPath(owner, prefix, this.resourcePath), 'group')}, ${original})`;
      }
    }

    if (call) {
      edits.push({ start: node.start, end: node.end, text: inJsxAttribute ? `{${call}}` : call });
    }
  }

  if (edits.length === 0) {
    return source;
  }

  let output = source;

  for (const { start, end, text } of edits.toSorted((a, b) => b.start - a.start)) {
    output = output.slice(0, start) + text + output.slice(end);
  }

  // After the directive prologue ('use client', 'use server'), which must stay first.
  const directives = ast.program.directives ?? [];
  const at = directives.length > 0 ? directives.at(-1).end : 0;
  const lines = [
    `import { message as __message, messages as __messages } from '${engine}/registry';`,
    ...[...imports].map(([specifier, name]) => `import ${name} from '${specifier}';`),
  ];

  // Inserting at `at` keeps every earlier offset: the edits above are all after it.
  return `${output.slice(0, at)}\n${lines.join('\n')}\n${output.slice(at)}`;
}

/** The loader where a package of the project's stands for the engine, re-exporting it with its registry. */
const forPackages = (standing) =>
  function messagesLoader(source) {
    return load.call(this, source, standing);
  };

module.exports = forPackages([]);
module.exports.forPackages = forPackages;
