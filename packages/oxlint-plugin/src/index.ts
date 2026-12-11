/*
 * Lint rules for apps built on @jobber-space/components: the theme's tokens and scale, and the
 * components' parts used as they are meant to be. An oxlint JS plugin (`jsPlugins`), its rules
 * named `jobber-space/<rule>`; `@jobber-space/oxlint-plugin/recommended` turns them all on.
 *
 * jobber-space/no-arbitrary-color: colours come from the theme's semantic tokens
 * (bg-surface-brand, text-on-primary, shadow-overlay …), never from arbitrary
 * values in class names such as `bg-[#067a76]`, `text-[rgb(…)]` or a colour inside
 * `shadow-[…]`. Add a token in packages/components/src/styles/tokens.css (and tokens.ts) instead.
 *
 * jobber-space/no-arbitrary-scale-value: a length or a percentage the scale already has is written
 * from the scale: `max-w-[67.5rem]` is `max-w-270` (n × --spacing, 0.25rem), `w-[1px]` is
 * `w-px`, `h-[60%]` is `h-3/5`, `w-[100%]` is `w-full`. Checked for the utilities that read
 * --spacing; a theme token of the same value (`size-icon-md`) where it means the same thing.
 *
 * jobber-space/blank-line-after-directive: a blank line after 'use client' and 'use server',
 * which say where the file runs and stand apart from its imports. `oxlint --fix` adds it.
 *
 * jobber-space/no-class-concatenation: class names are joined with cn() (or mergeClass in
 * @jobber-space/components), never with a template string `${a} b` or `+`: cn merges conflicting
 * classes and drops false ones, and Tailwind can't read a class built from pieces.
 * Checked in `className` and in cn()/mergeClass() arguments.
 *
 * jobber-space/gauge-name: a Progress or a Meter (@jobber-space/components) has a name: `aria-label`,
 * `aria-labelledby`, or its ProgressLabel / MeterLabel inside, as a screen reader hears it
 * before the value ("17 of 67, progress bar, 25%"). ui-sdk only warns in dev once one renders,
 * and `aria-hidden` doesn't quiet it: name the bar by the text beside it instead.
 *
 * jobber-space/focusable-disabled-trigger: a TooltipTrigger that can be disabled stays focusable:
 * `disabled` on it or on the element of its `render` (through nested `render`s, as a
 * MenuTrigger's) comes with `focusableWhenDisabled`. A natively disabled button leaves the
 * Tab order, never shows its tooltip and drops the focus it had; ui-sdk warns in dev only when
 * one binds disabled.
 *
 * jobber-space/no-mixed-parts: a Card frames content that is there, an Empty stands in for content that
 * isn't. So Card's parts (CardHeader, CardTitle …) go only
 * in a Card and Empty's (EmptyHeader, EmptyTitle …) only in an Empty, the nearest of the two
 * above them deciding; and an Empty never stands directly in a Card, a Card only to frame it.
 * An Empty in a Card's CardContent, under the card's header, is fine. It sees one file's markup:
 * a part handed in from another component isn't checked.
 *
 * jobber-space/icon-size-token: an icon (an element named `…Icon`, or a Spinner) never takes `size-3`,
 * `size-3.5` or `size-4`. Inside a part of @jobber-space/components it goes without a size class,
 * the part sizes it; on its own it takes `size-icon-xs`, `size-icon-sm` or `size-icon-md` by the
 * text beside it. It reads the strings in its `className`, through cn() and conditions.
 *
 * jobber-space/card-size: a Card's padding and the gap between its parts come from its `size`
 * (`flush`, `sm`, `md`, `lg`),
 * never from `p-*` or `gap-*` in its `className`, so cards share one scale. It reads the
 * strings in `className`, through cn() and conditions, and a constant of the same file the
 * className names (`const panel = 'gap-4 p-5'`).
 *
 * jobber-space/button-name: a Button is named once. With only an icon inside (an element named
 * `…Icon`, an `svg`, a corner StatusIndicator) it takes an `aria-label`, all a screen reader
 * hears; with text it takes none, its text is its name. The kit's CSS makes a Button with an
 * `aria-label` and only an icon square, and `:has()` can't see text: a label beside text would
 * square it. A trigger drawn as a Button (`render={<Button … />}`) is judged with the trigger's
 * children; an expression it can't read is left alone.
 *
 * jobber-space/separate-type-exports: types are exported apart from what the code runs, as they
 * are imported (`import/consistent-type-specifier-style`): `export type { ButtonProps }` beside
 * `export { Button }`, never `export { Button, type ButtonProps }`. `oxlint --fix` splits the
 * statement in two (the formatter lays them out); one with a comment inside is left to the hand.
 *
 * jobber-space/no-export-all: a module re-exports by name, `export { a } from './a.js'` and
 * `export type { B } from './a.js'`, never `export * from './a.js'`: what it offers is written
 * where it is offered, and a name the other module adds isn't offered unseen. `export * as ns`
 * names what it offers and is left alone. Not in `recommended`: a project turns it on.
 *
 * jobber-space/no-restricted-text: text a project keeps out of its sources, by pattern, with
 * the message to show: `{ patterns: [{ pattern: '[\\u0400-\\u04FF]', message: '…' }] }`. It reads
 * the whole file (comments, strings, JSX text). Off unless configured; the kit keeps its
 * public packages free of an app's words with it (ticket ids, another language's text).
 *
 * The rules of a Next.js app on @jobber-space/i18n-next, which `@jobber-space/oxlint-plugin/next`
 * turns on (not in `recommended`):
 *
 * jobber-space/one-translator: one translator per function or component, `useTranslations()`
 * (client) or `getTranslations()` (server), with the whole keys written out:
 * `t('common.actions.save')`, t(`errors.${code}`), never a second `tCommon` beside `t`.
 *
 * jobber-space/metadata-shape: generateMetadata returns its object over several lines, after a
 * blank line: `const t = …;`, an empty line, `return {`, `title: t('…'),`, `};`. `oxlint --fix`
 * breaks the line and adds the blank one; the formatter does the rest.
 *
 * jobber-space/client-language-name: a client component names a language through
 * `languageName()` of @jobber-space/i18n-next/language-name (or the app's hook over it), never
 * `format.displayName(code, { type: 'language' })`: Safari writes «Румынский», Node and Chrome
 * «румынский», so a name rendered on the server doesn't hydrate in Safari.
 */

interface Node {
  type: string;
  value?: unknown;
  value_?: unknown;
}
interface TemplateElementNode extends Node {
  value: { raw: string; cooked: string | null };
}
interface StatementNode extends Node {
  start: number;
  end: number;
  directive?: string;
}
interface ProgramNode extends Node {
  body: StatementNode[];
}
interface Fixer {
  insertTextAfterRange(range: [number, number], text: string): unknown;
  replaceTextRange(range: [number, number], text: string): unknown;
}
interface Location {
  line: number;
  column: number;
}
interface Context {
  filename: string;
  options?: unknown[];
  sourceCode: { text: string };
  report(descriptor: {
    node: Node;
    message: string;
    loc?: { start: Location; end: Location };
    fix?: (fixer: Fixer) => unknown;
  }): void;
}

// An arbitrary value `[…]` holding a hex colour or a colour function.
const arbitraryColor =
  /\[[^\]\s]*?(?:#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z])|(?<![a-zA-Z-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\()/;

const message =
  'Arbitrary colour in a class name: use a semantic token from @jobber-space/components (tokens.css), or add one there.';

const noArbitraryColor = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow arbitrary colour values in class names.' },
  },
  create(context: Context) {
    const check = (node: Node, text: string) => {
      if (arbitraryColor.test(text)) {
        context.report({ node, message });
      }
    };
    return {
      Literal(node: Node) {
        if (typeof node.value === 'string') {
          check(node, node.value);
        }
      },
      TemplateElement(node: TemplateElementNode) {
        check(node, node.value.raw);
      },
    };
  },
};

/*
 * The utilities that read --spacing (`w-4` is `calc(var(--spacing) * 4)`), and those of them that
 * also take a fraction (`w-1/2`). The kit keeps Tailwind's --spacing, 0.25rem: Tailwind takes any
 * multiple of 0.25, so every rem that is a whole number of px at 16px has a class.
 */
const spacingUtility =
  'w|h|size|min-w|max-w|min-h|max-h|inline|block|basis|p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xyse])?|top|right|bottom|left|start|end|translate-[xy]|scroll-[mp][xytrblse]?|indent|border-spacing(?:-[xy])?';
const fractionUtility =
  /^(?:w|h|size|min-w|max-w|min-h|max-h|basis|inset(?:-[xyse])?|top|right|bottom|left|start|end|translate-[xy])$/;
const arbitraryLength = new RegExp(
  `(?<![\\w\\-[\\]/])(-?)(${spacingUtility})-\\[(-?)(\\d*\\.?\\d+)(rem|px|%)\\](?![\\w\\-[(])`,
  'g',
);

// Percentages a fraction gives exactly (thirds and sixths would be rounded).
const fractions: Record<string, string> = {
  '20': '1/5',
  '25': '1/4',
  '40': '2/5',
  '50': '1/2',
  '60': '3/5',
  '75': '3/4',
  '80': '4/5',
  '100': 'full',
};

/** The scale's class for `utility-[value]`, or null where the scale has none of exactly that value. */
function scaleClass(sign: string, utility: string, number: string, unit: string) {
  const value = Number(number);
  let step: string | undefined;

  if (value === 0) {
    step = '0';
  } else if (unit === 'rem' && Number.isInteger(value * 16)) {
    step = String(value * 4);
  } else if (unit === 'px' && value === 1) {
    step = 'px';
  } else if (unit === '%' && fractionUtility.test(utility)) {
    step = fractions[number];
  }

  return step === undefined ? null : `${sign}${utility}-${step}`;
}

const noArbitraryScaleValue = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow arbitrary lengths that the spacing scale or a fraction already has.',
    },
  },
  create(context: Context) {
    const check = (node: Node, text: string) => {
      for (const match of text.matchAll(arbitraryLength)) {
        const [written, negative, utility, minus, number, unit] = match;
        const sign = negative || minus ? '-' : '';
        const suggested = scaleClass(sign, utility!, number!, unit!);

        if (suggested !== null && !(negative && minus)) {
          context.report({
            node,
            message: `\`${written}\` is \`${suggested}\` on Tailwind's scale (n × 0.25rem, a fraction, px, full): write that, or the theme's token of the same value where it means the same thing (size-icon-md, max-w-measure).`,
          });
        }
      }
    };
    return {
      Literal(node: Node) {
        if (typeof node.value === 'string') {
          check(node, node.value);
        }
      },
      TemplateElement(node: TemplateElementNode) {
        check(node, node.value.raw);
      },
    };
  },
};

const directives = new Set(['use client', 'use server']);

const blankLineAfterDirective = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    docs: { description: "Require a blank line after 'use client' and 'use server'." },
  },
  create(context: Context) {
    return {
      Program(program: ProgramNode) {
        const { text } = context.sourceCode;

        for (const statement of program.body) {
          if (!statement.directive || !directives.has(statement.directive)) {
            continue;
          }

          const lineEnd = text.indexOf('\n', statement.end);

          // The last line of a file, or already followed by an empty line.
          if (lineEnd === -1 || lineEnd === text.length - 1 || text[lineEnd + 1] === '\n') {
            continue;
          }

          context.report({
            node: statement,
            message: "A blank line goes after 'use client' and 'use server'.",
            fix: (fixer) => fixer.insertTextAfterRange([lineEnd, lineEnd + 1], '\n'),
          });
        }
      },
    };
  },
};

interface ExportSpecifierNode extends StatementNode {
  exportKind?: 'type' | 'value';
}
interface ExportNamedNode extends StatementNode {
  exportKind?: 'type' | 'value';
  declaration?: Node | null;
  specifiers: ExportSpecifierNode[];
  source?: StatementNode | null;
}

const separateTypeExports = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description: 'Require types to be exported with `export type { … }`, apart from values.',
    },
  },
  create(context: Context) {
    return {
      ExportNamedDeclaration(node: ExportNamedNode) {
        if (node.exportKind === 'type' || node.declaration) {
          return;
        }

        const types = node.specifiers.filter((specifier) => specifier.exportKind === 'type');

        if (types.length === 0) {
          return;
        }

        const { text } = context.sourceCode;
        const statement = text.slice(node.start, node.end);
        const values = node.specifiers.filter((specifier) => specifier.exportKind !== 'type');
        // What a specifier says without its `type`: `type B as C` is `B as C`.
        const names = (list: ExportSpecifierNode[]) =>
          list.map((specifier) =>
            text.slice(specifier.start, specifier.end).replace(/^type\s+/, ''),
          );
        const from = node.source ? ` from ${text.slice(node.source.start, node.source.end)}` : '';
        const end = statement.trimEnd().endsWith(';') ? ';' : '';
        const split = [
          ...(values.length > 0 ? [`export { ${names(values).join(', ')} }${from}${end}`] : []),
          `export type { ${names(types).join(', ')} }${from}${end}`,
        ].join('\n');
        // A comment between the names would be lost: that statement is split by hand.
        const commented = /\/\/|\/\*/.test(statement);

        context.report({
          node,
          message:
            'Export types apart from values: `export type { … }` beside `export { … }`, not `export { a, type B }`.',
          ...(commented
            ? {}
            : { fix: (fixer: Fixer) => fixer.replaceTextRange([node.start, node.end], split) }),
        });
      },
    };
  },
};

interface ExportAllNode extends Node {
  exported: Node | null;
}

const noExportAll = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow `export * from`: re-export by name.' },
  },
  create(context: Context) {
    return {
      ExportAllDeclaration(node: ExportAllNode) {
        if (node.exported) {
          return;
        }

        context.report({
          node,
          message:
            "Re-export by name: `export { a } from '…'` and `export type { B } from '…'`, never `export *`.",
        });
      },
    };
  },
};

interface RestrictedPattern {
  pattern: string;
  flags?: string;
  message: string;
}

/* The line and column (from 1 and 0) of an index in a text. */
function locationOf(text: string, index: number): Location {
  const before = text.slice(0, index);
  const line = before.split('\n').length;

  return { line, column: index - (before.lastIndexOf('\n') + 1) };
}

const noRestrictedText = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow text matching the configured patterns anywhere in a file.' },
    schema: [
      {
        type: 'object',
        properties: { patterns: { type: 'array' } },
        additionalProperties: false,
      },
    ],
  },
  create(context: Context) {
    const option = (context.options?.[0] ?? {}) as { patterns?: RestrictedPattern[] };
    const patterns = (option.patterns ?? []).map((entry) => ({
      expression: new RegExp(entry.pattern, `${(entry.flags ?? '').replace('g', '')}g`),
      message: entry.message,
    }));

    return {
      Program(program: ProgramNode) {
        const { text } = context.sourceCode;

        for (const { expression, message: said } of patterns) {
          for (const match of text.matchAll(expression)) {
            const start = match.index;

            context.report({
              node: program,
              message: `${said} ("${match[0]}")`,
              loc: {
                start: locationOf(text, start),
                end: locationOf(text, start + match[0].length),
              },
            });
          }
        }
      },
    };
  },
};

/** Any AST node: its child nodes are found by walking its own properties. */
type AnyNode = Node & Record<string, unknown>;

const isNode = (value: unknown): value is AnyNode =>
  typeof value === 'object' && value !== null && typeof (value as Node).type === 'string';

/** cn() and mergeClass(): their arguments are checked by the call itself, not again. */
const classJoiners = new Set(['cn', 'mergeClass']);

const isClassJoin = (node: AnyNode) =>
  node.type === 'CallExpression' &&
  isNode(node['callee']) &&
  node['callee'].type === 'Identifier' &&
  classJoiners.has(node['callee']['name'] as string);

const isText = (node: unknown) =>
  isNode(node) &&
  ((node.type === 'Literal' && typeof node.value === 'string') || node.type === 'TemplateLiteral');

/** The first template string with a `${}` or string `+` inside `node`, or null. */
function concatenationIn(node: AnyNode): AnyNode | null {
  if (
    node.type === 'TemplateLiteral' &&
    Array.isArray(node['expressions']) &&
    node['expressions'].length > 0
  ) {
    return node;
  }

  if (
    node.type === 'BinaryExpression' &&
    node['operator'] === '+' &&
    (isText(node['left']) || isText(node['right']))
  ) {
    return node;
  }

  for (const [key, value] of Object.entries(node)) {
    if (key === 'parent') {
      continue;
    }

    for (const child of Array.isArray(value) ? value : [value]) {
      if (isNode(child) && !isClassJoin(child)) {
        const found = concatenationIn(child);

        if (found) {
          return found;
        }
      }
    }
  }

  return null;
}

const concatenationMessage =
  "Join class names with cn(), not a template string or +: cn(base, condition && 'extra').";

const noClassConcatenation = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow building class names from template strings or +.' },
  },
  create(context: Context) {
    const check = (node: AnyNode) => {
      const found = concatenationIn(node);

      if (found) {
        context.report({ node: found, message: concatenationMessage });
      }
    };

    return {
      JSXAttribute(node: AnyNode) {
        const name = node['name'] as AnyNode | undefined;
        const value = node.value as AnyNode | undefined;

        if (name?.['name'] !== 'className' || value?.type !== 'JSXExpressionContainer') {
          return;
        }

        const expression = value['expression'] as AnyNode;

        if (!isClassJoin(expression)) {
          check(expression);
        }
      },
      CallExpression(node: AnyNode) {
        if (!isClassJoin(node)) {
          return;
        }

        for (const argument of node['arguments'] as AnyNode[]) {
          check(argument);
        }
      },
    };
  },
};

/** A gauge and the part inside it that names it. */
const gaugeLabels: Record<string, string> = { Progress: 'ProgressLabel', Meter: 'MeterLabel' };

const elementName = (node: AnyNode) => {
  const name = (node['openingElement'] as AnyNode)['name'] as AnyNode;

  return name.type === 'JSXIdentifier' ? String(name['name']) : '';
};

/** Whether `label` is among the element's children, at any depth. */
const holds = (node: AnyNode, label: string): boolean =>
  ((node['children'] as AnyNode[] | undefined) ?? []).some(
    (child) =>
      (child.type === 'JSXElement' && (elementName(child) === label || holds(child, label))) ||
      (child.type === 'JSXFragment' && holds(child, label)),
  );

const gaugeName = {
  meta: {
    type: 'problem',
    docs: { description: 'A Progress or a Meter has an accessible name.' },
  },
  create(context: Context) {
    return {
      JSXElement(node: AnyNode) {
        const gauge = elementName(node);
        const label = gaugeLabels[gauge];

        if (!label) {
          return;
        }

        const attributes = (node['openingElement'] as AnyNode)['attributes'] as AnyNode[];
        const named = attributes.some((attribute) => {
          const name = (attribute['name'] as AnyNode | undefined)?.['name'];

          return (
            attribute.type === 'JSXSpreadAttribute' ||
            name === 'aria-label' ||
            name === 'aria-labelledby'
          );
        });

        if (!named && !holds(node, label)) {
          context.report({
            node,
            message: `A ${gauge} without a name: a screen reader hears only its value. Put the text that says what it measures in a ${label} inside, or give it \`aria-labelledby\` or \`aria-label\`; not \`aria-hidden\` (ui-sdk still warns).`,
          });
        }
      },
    };
  },
};

const attributeOf = (element: AnyNode, name: string) =>
  ((element['openingElement'] as AnyNode)['attributes'] as AnyNode[]).find(
    (attribute) => (attribute['name'] as AnyNode | undefined)?.['name'] === name,
  );

/** The element of a `render={<… />}`, or nothing. */
const renderOf = (element: AnyNode) => {
  const value = attributeOf(element, 'render')?.['value'] as AnyNode | undefined;
  const expression = value?.['expression'] as AnyNode | undefined;

  return expression?.type === 'JSXElement' ? expression : undefined;
};

// `size-3`, `size-3.5` or `size-4`, with or without a variant (`sm:size-4`).
const rawIconSize = /(?<![\w-])size-(?:3\.5|3|4)(?![\w.])/;

/** Every string written in `node`: literals and the text of template strings. */
function stringsIn(node: AnyNode): string[] {
  if (node.type === 'Literal') {
    return typeof node.value === 'string' ? [node.value] : [];
  }

  if (node.type === 'TemplateElement') {
    return [(node as unknown as TemplateElementNode).value.raw];
  }

  return Object.entries(node).flatMap(([key, value]) =>
    key === 'parent'
      ? []
      : (Array.isArray(value) ? value : [value]).filter(isNode).flatMap(stringsIn),
  );
}

const iconSizeToken = {
  meta: {
    type: 'problem',
    docs: { description: 'An icon is sized by its part or by a size-icon-* token.' },
  },
  create(context: Context) {
    return {
      JSXElement(node: AnyNode) {
        const name = elementName(node);

        if (!name.endsWith('Icon') && name !== 'Spinner') {
          return;
        }

        const value = attributeOf(node, 'className')?.['value'] as AnyNode | undefined;
        const raw = value ? stringsIn(value).find((text) => rawIconSize.test(text)) : undefined;

        if (raw !== undefined) {
          context.report({
            node,
            message: `${name} with \`${rawIconSize.exec(raw)?.[0]}\`: inside a part of @jobber-space/components drop the size class (the part sizes the icon); on its own use size-icon-xs, size-icon-sm or size-icon-md by the text beside it.`,
          });
        }
      },
    };
  },
};

const focusableDisabledTrigger = {
  meta: {
    type: 'problem',
    docs: { description: 'A disabled tooltip trigger stays focusable.' },
  },
  create(context: Context) {
    return {
      JSXElement(node: AnyNode) {
        if (elementName(node) !== 'TooltipTrigger') {
          return;
        }

        for (let element: AnyNode | undefined = node; element; element = renderOf(element)) {
          const disabled = attributeOf(element, 'disabled');
          const value = disabled?.['value'] as AnyNode | null | undefined;
          const off =
            value?.type === 'JSXExpressionContainer' &&
            (value['expression'] as AnyNode).type === 'Literal' &&
            (value['expression'] as AnyNode)['value'] === false;

          if (disabled && !off && !attributeOf(element, 'focusableWhenDisabled')) {
            context.report({
              node: disabled,
              message:
                'A tooltip trigger that can be disabled takes `focusableWhenDisabled`: natively disabled, it leaves the Tab order, never shows its tooltip and drops the focus it had.',
            });
          }
        }
      },
    };
  },
};

// A padding or a gap utility, with or without a variant (`sm:p-6`, `max-md:gap-4`).
const cardSpacing = /(?<![\w-])(?:[\w@[\]=/-]+:)*(?:p[xytblrse]?|gap(?:-[xy])?)-[\w.[\]()/-]+/;

/** The names an expression reads (`panel` in `cn(panel, …)`), not member names or call names. */
function identifiersIn(node: AnyNode): string[] {
  if (node.type === 'Identifier') {
    return [String(node['name'])];
  }

  return Object.entries(node).flatMap(([key, value]) =>
    key === 'parent' || key === 'property' || key === 'callee'
      ? []
      : (Array.isArray(value) ? value : [value]).filter(isNode).flatMap(identifiersIn),
  );
}

const cardSize = {
  meta: {
    type: 'problem',
    docs: { description: "A Card's padding and gap come from its size." },
  },
  create(context: Context) {
    return {
      JSXElement(node: AnyNode) {
        if (elementName(node) !== 'Card') {
          return;
        }

        const value = attributeOf(node, 'className')?.['value'] as AnyNode | undefined;

        if (!value) {
          return;
        }

        // A constant of this file the className names, written as one string.
        const constants = identifiersIn(value).flatMap((name) => {
          const match = new RegExp(String.raw`\bconst ${name}\s*=\s*(['"])([^'"\n]*)\1`).exec(
            context.sourceCode.text,
          );

          return match?.[2] === undefined ? [] : [match[2]];
        });
        const raw = [...stringsIn(value), ...constants].find((text) => cardSpacing.test(text));

        if (raw !== undefined) {
          context.report({
            node,
            message: `Card with \`${cardSpacing.exec(raw)?.[0]}\`: its padding and gap come from \`size\` (flush, sm p-4, md p-5 by default, lg p-6), \`divided\` for rules between rows. Content of its own spacing goes on a part or a child.`,
          });
        }
      },
    };
  },
};

/** The parts of Card and Empty (@jobber-space/components), by the component they belong to. */
const partsOf: Record<string, readonly string[]> = {
  Card: [
    'CardHeader',
    'CardTitle',
    'CardAction',
    'CardCount',
    'CardDescription',
    'CardContent',
    'CardFooter',
  ],
  Empty: ['EmptyCode', 'EmptyHeader', 'EmptyTitle', 'EmptyDescription', 'EmptyActions'],
};

const ownerOf = (part: string) =>
  Object.keys(partsOf).find((root) => partsOf[root]?.includes(part));

const noMixedParts = {
  meta: {
    type: 'problem',
    docs: {
      description: "Card's parts go in a Card, Empty's in an Empty, and no Card frames an Empty.",
    },
  },
  create(context: Context) {
    /**
     * The parts under `root`'s element, down to the next Card or Empty (its own visit checks
     * inside it). The root's own children, through conditions and lists but no element
     * between, go into `children`.
     */
    const check = (node: AnyNode, root: string, children: AnyNode[] | null) => {
      for (const [key, value] of Object.entries(node)) {
        if (key === 'parent' || key === 'openingElement' || key === 'closingElement') {
          continue;
        }

        for (const child of Array.isArray(value) ? value : [value]) {
          if (!isNode(child)) {
            continue;
          }

          if (child.type !== 'JSXElement') {
            check(child, root, children);
            continue;
          }

          children?.push(child);
          const name = elementName(child);

          if (name in partsOf) {
            continue;
          }

          const owner = ownerOf(name);

          if (owner && owner !== root) {
            context.report({
              node: child,
              message: `${owner === 'Empty' ? 'An' : 'A'} ${name} in ${root === 'Card' ? 'a Card' : 'an Empty'}: each takes only its own parts. A Card frames content that is there, an Empty stands in for content that isn't.`,
            });
          }

          check(child, root, null);
        }
      }
    };

    return {
      JSXElement(node: AnyNode) {
        const root = elementName(node);

        if (!(root in partsOf)) {
          return;
        }

        const children: AnyNode[] = [];
        check(node, root, children);

        // A Card with nothing but an Empty in it exists only to frame the message.
        if (
          root === 'Card' &&
          children.length > 0 &&
          children.every((child) => elementName(child) === 'Empty')
        ) {
          for (const child of children) {
            context.report({
              node: child,
              message:
                'A Card with nothing but an Empty in it: a Card only to frame a message. Where the content has no frame, the Empty takes `appearance="muted"`; a list has its TableFrame; under a card\'s header it goes in the CardContent.',
            });
          }
        }
      },
    };
  },
};

// The rules of a Next.js app on @jobber-space/i18n-next (`./next`).

const functionTypes = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
]);

const translators = new Set(['getTranslations', 'useTranslations']);

/** The function a node is in, the nearest one, or null at the top of the module. */
function enclosingFunction(node: AnyNode): AnyNode | null {
  let current = node['parent'] as AnyNode | undefined;

  while (current) {
    if (functionTypes.has(current.type)) {
      return current;
    }

    current = current['parent'] as AnyNode | undefined;
  }

  return null;
}

const oneTranslatorMessage =
  "One translator per function: one useTranslations() or getTranslations(), with the whole keys, t('common.actions.save'), instead of a second translator beside it.";

const oneTranslator = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Allow one useTranslations / getTranslations call per function.' },
  },
  create(context: Context) {
    const seen = new Set<AnyNode>();

    return {
      CallExpression(node: AnyNode) {
        const callee = node['callee'] as AnyNode;

        if (callee.type !== 'Identifier' || !translators.has(callee['name'] as string)) {
          return;
        }

        const owner = enclosingFunction(node);

        if (!owner) {
          return;
        }

        if (seen.has(owner)) {
          context.report({ node, message: oneTranslatorMessage });
        } else {
          seen.add(owner);
        }
      },
    };
  },
};

interface RangedNode extends AnyNode {
  start: number;
  end: number;
}

const unwrapObject = (node: AnyNode | null | undefined): RangedNode | null => {
  let current = node;

  while (current?.type === 'TSSatisfiesExpression' || current?.type === 'TSAsExpression') {
    current = current['expression'] as AnyNode;
  }

  return current?.type === 'ObjectExpression' ? (current as RangedNode) : null;
};

const metadataShape = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    docs: {
      description: 'generateMetadata returns its object over several lines, after a blank line.',
    },
  },
  create(context: Context) {
    const { text } = context.sourceCode;

    const checkBody = (body: AnyNode) => {
      const statements = body['body'] as RangedNode[];

      statements.forEach((statement, index) => {
        if (statement.type !== 'ReturnStatement') {
          return;
        }

        const object = unwrapObject(statement['argument'] as AnyNode | null);
        const properties = (object?.['properties'] ?? []) as RangedNode[];
        const first = properties[0];

        if (object && first && !text.slice(object.start + 1, first.start).includes('\n')) {
          context.report({
            node: object,
            message:
              'generateMetadata returns its object over several lines: `return {`, then one property a line.',
            fix: (fixer) => fixer.insertTextAfterRange([object.start, object.start + 1], '\n'),
          });
        }

        const previous = statements[index - 1];

        if (!previous) {
          return;
        }

        const between = text.slice(previous.end, statement.start);

        if ((between.match(/\n/g) ?? []).length < 2) {
          const lineStart = text.lastIndexOf('\n', statement.start - 1);

          context.report({
            node: statement,
            message: 'A blank line goes before the return of generateMetadata.',
            fix: (fixer) => fixer.insertTextAfterRange([lineStart, lineStart + 1], '\n'),
          });
        }
      });
    };

    return {
      FunctionDeclaration(node: AnyNode) {
        const id = node['id'] as AnyNode | null;

        if (id?.['name'] === 'generateMetadata') {
          checkBody(node['body'] as AnyNode);
        }
      },
    };
  },
};

/** `{ type: 'language' }`: the options of a language's display name. */
const isLanguageOptions = (node: AnyNode | undefined) =>
  node?.type === 'ObjectExpression' &&
  (node['properties'] as AnyNode[]).some((property) => {
    const key = property['key'] as AnyNode | undefined;
    const value = property['value'] as AnyNode | undefined;

    return (
      (key?.['name'] === 'type' || key?.['value'] === 'type') &&
      value?.type === 'Literal' &&
      value['value'] === 'language'
    );
  });

const clientLanguageName = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "A client component names a language through @jobber-space/i18n-next's languageName().",
    },
  },
  create(context: Context) {
    let client = false;

    return {
      Program(program: ProgramNode) {
        client = program.body.some((statement) => statement.directive === 'use client');
      },
      CallExpression(node: AnyNode) {
        const callee = node['callee'] as AnyNode;
        const property =
          callee.type === 'MemberExpression' ? (callee['property'] as AnyNode) : null;

        if (
          client &&
          property?.['name'] === 'displayName' &&
          (node['arguments'] as AnyNode[]).some(isLanguageOptions)
        ) {
          context.report({
            node,
            message:
              "A language's name in a client component goes through languageName() of @jobber-space/i18n-next/language-name (or the app's hook over it): Safari writes «Румынский», Node and Chrome «румынский», so a name from format.displayName doesn't hydrate in Safari.",
          });
        }
      },
    };
  },
};

// ---------------------------------------------------------------- a button's name

/** An icon: an element named `…Icon`, an `svg`, or a mark that stands beside one. */
const isIconElement = (node: AnyNode) => {
  const name = elementName(node);

  return (
    name.endsWith('Icon') || name === 'svg' || name === 'Spinner' || name === 'StatusIndicator'
  );
};

/**
 * What a Button's children show: `text` (words a reader sees), `icon` (icons alone), or
 * `unknown` (an expression or an element of another kind, which the rule leaves alone).
 */
function childrenShow(children: AnyNode[]): 'text' | 'icon' | 'unknown' | 'none' {
  let icon = false;
  let unknown = false;

  for (const child of children) {
    if (child.type === 'JSXText') {
      if (String(child.value).trim() !== '') {
        return 'text';
      }
    } else if (child.type === 'JSXExpressionContainer') {
      const expression = child['expression'] as AnyNode;

      if (isText(expression)) {
        return 'text';
      }

      if (expression.type !== 'JSXEmptyExpression') {
        unknown = true;
      }
    } else if (child.type === 'JSXElement' && isIconElement(child)) {
      icon = true;
    } else if (child.type === 'JSXElement' || child.type === 'JSXFragment') {
      const inside = childrenShow((child['children'] as AnyNode[] | undefined) ?? []);

      if (inside === 'text') {
        return 'text';
      }

      unknown = true;
    }
  }

  return unknown ? 'unknown' : icon ? 'icon' : 'none';
}

const buttonName = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'A Button with only an icon is named by `aria-label`, and one with text takes none.',
    },
  },
  create(context: Context) {
    /** The Button's attributes, judged with the children it shows (its own, or its trigger's). */
    const check = (button: AnyNode, children: AnyNode[]) => {
      const attributes = (button['openingElement'] as AnyNode)['attributes'] as AnyNode[];
      const spread = attributes.some((attribute) => attribute.type === 'JSXSpreadAttribute');
      const label = attributeOf(button, 'aria-label');
      const shows = childrenShow(children);

      if (shows === 'text' && label) {
        context.report({
          node: label,
          message:
            "A Button with text takes no `aria-label`: its text is its name, and with an `aria-label` and an icon its CSS can't tell it from an icon button (square). Say more in the text, or describe it with `aria-describedby` or a Tooltip.",
        });
      }

      if (shows === 'icon' && !label && !spread) {
        context.report({
          node: button,
          message:
            'A Button with only an icon takes an `aria-label`: it is all a screen reader hears, and it makes the button square. A label shown in a Tooltip says the same (`type="label"`).',
        });
      }
    };

    return {
      JSXElement(node: AnyNode) {
        const children = (node['children'] as AnyNode[] | undefined) ?? [];

        if (elementName(node) === 'Button' && children.length > 0) {
          check(node, children);
        }

        // A trigger drawn as a Button (`render={<Button … />}`) gives it its own children.
        const rendered = renderOf(node);

        if (
          rendered &&
          elementName(rendered) === 'Button' &&
          ((rendered['children'] as AnyNode[] | undefined) ?? []).length === 0
        ) {
          check(rendered, children);
        }
      },
    };
  },
};

export default {
  meta: { name: 'jobber-space' },
  rules: {
    'no-arbitrary-color': noArbitraryColor,
    'no-arbitrary-scale-value': noArbitraryScaleValue,
    'blank-line-after-directive': blankLineAfterDirective,
    'no-class-concatenation': noClassConcatenation,
    'gauge-name': gaugeName,
    'focusable-disabled-trigger': focusableDisabledTrigger,
    'no-mixed-parts': noMixedParts,
    'icon-size-token': iconSizeToken,
    'card-size': cardSize,
    'button-name': buttonName,
    'separate-type-exports': separateTypeExports,
    'no-export-all': noExportAll,
    'no-restricted-text': noRestrictedText,
    'one-translator': oneTranslator,
    'metadata-shape': metadataShape,
    'client-language-name': clientLanguageName,
  },
};
