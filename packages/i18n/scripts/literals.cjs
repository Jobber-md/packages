// The strings a module writes where a key may be: what the loader (../loader.cjs) turns into the
// texts a page carries, and what `i18n-messages --unused` (./compiler.mjs) counts as a key's use.
// One walk for both, so a key the loader brings to a page is never one the compiler calls unused.
//
// Babel 8: a template literal type is a TSTemplateLiteralType of its own, so a type like
// `errors.${ErrorKey}` never reaches the TemplateLiteral branch below (Babel 7 made it a
// TemplateLiteral, and the loader put a call into the type).
const path = require('node:path');

const { parse } = require('@babel/parser');

/** A string literal in a place that isn't an expression: a type, a module name, a property's name. */
function isNotExpression(parent, key) {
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

/** Whether `node` is a call of `codeKey`, by its name or as a member (`i18n.codeKey`). */
function callsCodeKey(node) {
  const { callee } = node;

  return (
    (callee.type === 'Identifier' && callee.name === 'codeKey') ||
    ((callee.type === 'MemberExpression' || callee.type === 'OptionalMemberExpression') &&
      !callee.computed &&
      callee.property.type === 'Identifier' &&
      callee.property.name === 'codeKey')
  );
}

const skipped = new Set([
  'loc',
  'start',
  'end',
  'leadingComments',
  'trailingComments',
  'innerComments',
  'extra',
]);

function visit(node, parent, key, found) {
  if (!node || typeof node.type !== 'string') {
    return;
  }

  // A code `codeKey` spells as a key: its first argument, as written.
  const ofCodeKey =
    parent?.type === 'CallExpression' &&
    key === 'arguments' &&
    parent.arguments[0] === node &&
    callsCodeKey(parent);

  if (node.type === 'StringLiteral' && parent && !isNotExpression(parent, key)) {
    found.push({ node, inJsxAttribute: parent.type === 'JSXAttribute', ofCodeKey });
  } else if (node.type === 'TemplateLiteral' && node.expressions.length > 0) {
    found.push({ node, inJsxAttribute: false, ofCodeKey });
  }

  for (const child of Object.keys(node)) {
    if (skipped.has(child)) {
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
 * The module's AST and its strings in expressions (`{ node, inJsxAttribute, ofCodeKey }`): every
 * string literal, and every template with a `${…}`. Undefined for a source that doesn't parse.
 */
function literalsOf(source, file) {
  const extension = path.extname(file);
  const plugins = ['decorators-legacy'];

  if (extension === '.ts' || extension === '.tsx' || extension === '.mts' || extension === '.cts') {
    plugins.push('typescript');
  }

  if (extension !== '.ts' && extension !== '.mts' && extension !== '.cts') {
    plugins.push('jsx');
  }

  let ast;

  try {
    ast = parse(source, { sourceType: 'module', plugins, errorRecovery: true });
  } catch {
    return undefined;
  }

  const found = [];

  visit(ast.program, null, null, found);

  return { ast, found };
}

module.exports = { literalsOf };
