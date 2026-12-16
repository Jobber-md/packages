import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  recipeUtilities,
  sharedLooks,
  statefulColors,
  transformScript,
  transformStyles,
} from '../codemod/css.mjs';
import { compileCss } from './tailwind.mjs';

const src = new URL('../src/', import.meta.url);

/** Every stylesheet of a folder of `src/`, comments taken out. */
const cssOf = (folder) =>
  readdirSync(new URL(folder, src), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.css'))
    .map((file) =>
      readFileSync(new URL(`${folder}${file}`, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''),
    );

test('cn and tv leave the kit for the app and the lite tailwind-variants', () => {
  const { text } = transformScript(
    "import { cn, tv } from '@jobber-space/components/utils';\nimport type { VariantProps } from '@jobber-space/components/utils';\n",
  );

  assert.equal(
    text,
    "import { cn } from '#/lib/cn';\nimport { tv } from 'tailwind-variants/lite';\nimport type { VariantProps } from 'tailwind-variants/lite';\n",
  );
});

test('the module for cn is the one given', () => {
  const { text } = transformScript("import { cn } from '@jobber-space/components/utils';\n", {
    cn: '@/lib/utils',
  });

  assert.equal(text, "import { cn } from '@/lib/utils';\n");
});

test("a recipe becomes its utility's class, a property of the same name stays", () => {
  const { text, notes } = transformScript(
    "import { popupSurface, listItem as row } from '@jobber-space/components/recipes';\nconst a = cn(popupSurface, 'p-1');\nconst b = <div className={row} />;\nconst c = { popupSurface: 1, x: theme.popupSurface };\n",
  );

  assert.equal(
    text,
    "const a = cn('popup-surface', 'p-1');\nconst b = <div className={'list-row'} />;\nconst c = { popupSurface: 1, x: theme.popupSurface };\n",
  );
  assert.equal(notes.length, 1);
});

test('every recipe of the old entry has a utility', () => {
  assert.equal(Object.keys(recipeUtilities).length, 13);
});

test("appearance is variant on the kit's components only", () => {
  const { text } = transformScript(
    'import { Card } from \'@jobber-space/components/card\';\nimport type { CardAppearance } from \'@jobber-space/components/card\';\n<Card\n  onClick={() => go()}\n  appearance="plain"\n/>;\n<Other appearance="x" />;\nlet a: CardAppearance;\n',
  );

  assert.match(text, /<Card\n {2}onClick=\{\(\) => go\(\)\}\n {2}variant="plain"/);
  assert.match(text, /<Other appearance="x" \/>/);
  assert.match(text, /let a: CardVariant;/);
});

test('a stylesheet imports tailwind.css and no longer scans the kit', () => {
  const { text } = transformStyles(
    "@import 'tailwindcss';\n@import '@jobber-space/components/theme.css';\n@source '../node_modules/@jobber-space/components';\n",
  );

  assert.equal(text, "@import 'tailwindcss';\n@import '@jobber-space/components/tailwind.css';\n");
});

test("data-appearance is data-variant where it is Radio's or RowList's", () => {
  const { text, notes } = transformScript(
    `import { Radio } from '@jobber-space/components/radio';\n` +
      `<Radio appearance="tile" className="p-1 data-[appearance=tile]:p-2" />;\n` +
      `<form className="[&_[data-slot=radio][data-appearance=tile]]:m-0" />;\n`,
  );

  assert.match(text, /<Radio variant="tile" className="p-1 data-\[variant=tile\]:p-2" \/>/);
  assert.match(text, /\[&_\[data-slot=radio\]\[data-variant=tile\]\]:m-0/);
  assert.deepEqual(notes, []);

  assert.deepEqual(transformStyles("[data-slot='row-list'][data-appearance='divided'] {}\n"), {
    text: "[data-slot='row-list'][data-variant='divided'] {}\n",
    notes: [],
  });
});

test("an app's own data-appearance stays, and the file is listed", () => {
  const script =
    `import { Card } from '@jobber-space/components/card';\n` +
    `export function Notice({ appearance, ...props }) {\n` +
    `  return <Card data-appearance={appearance} className="data-[appearance=loud]:p-6" {...props} />;\n` +
    `}\n`;
  const styles =
    ".notice[data-appearance='loud'] {}\n[data-slot='card'][data-appearance='loud'] {}\n";

  for (const { text, notes, source } of [
    { source: script, ...transformScript(script) },
    { source: styles, ...transformStyles(styles) },
  ]) {
    assert.equal(text, source);
    assert.equal(notes.length, 1);
    assert.match(notes[0], /`data-appearance` is left/);
  }
});

test('a tag is read past a comment, a nested brace and an arrow', () => {
  const { text } = transformScript(
    `import { Radio } from '@jobber-space/components/radio';\n` +
      `<Radio\n  // the app's own\n  onClick={() => go({ a: 1 > 0 })}\n  className={cn('p-1', 'data-[appearance=tile]:p-2')}\n/>;\n` +
      `<div className="group-data-[appearance=tile]:p-3" />;\n`,
  );

  assert.match(text, /data-\[variant=tile\]:p-2/);
  assert.match(text, /group-data-\[appearance=tile\]:p-3/);
});

test('a shared look under a variant is listed, a bare one and a utility are not', () => {
  const { notes } = transformScript(
    `const a = <a className="focus-visible:focus-ring rounded-md" />;\n` +
      `const b = cn('flex', 'max-md:scroll-fade-x', "data-[side='top']:popup-surface");\n`,
  );

  assert.equal(notes.length, 1);
  assert.match(
    notes[0],
    /^`focus-visible:focus-ring`, `max-md:scroll-fade-x`, `data-\[side='top'\]:popup-surface`:/,
  );

  assert.deepEqual(
    transformScript(
      `<a className="focus-ring focus-visible:outline-offset-1 md:container md:scroll-fade-x-none" />;\nconst c = { look: 'backdrop' };\n`,
    ).notes,
    [],
  );
});

test('the shared looks listed are every class that is no utility of the bridge', async () => {
  const classes = cssOf('styles/shared/').flatMap((css) =>
    [...css.replace(/@import[^;]*;/g, '').matchAll(/\.([a-z][a-z-]*[a-z])(?![\w-])/g)].map(
      ([, name]) => name,
    ),
  );
  const bridge = readFileSync(new URL('styles/bridge.css', src), 'utf8');
  // Tailwind's own utility too, so it takes a variant.
  const tailwinds = ['scrollbar-none'];

  assert.deepEqual(
    sharedLooks,
    [...new Set(classes)]
      .filter((name) => !bridge.includes(`@utility ${name} {`) && !tailwinds.includes(name))
      .toSorted(),
  );
});

test("a theme variable under Tailwind's name is listed with the kit's, a declaration is not", () => {
  const { notes } = transformScript(
    `<div className="bg-[var(--background-color-surface)] border-(--border-color-neutral) rounded-[var(--radius-md)]" />;\n`,
  );

  assert.equal(notes.length, 1);
  assert.match(
    notes[0],
    /^`--background-color-surface` is `--surface`, `--border-color-neutral` is `--border-neutral` now/,
  );

  assert.match(
    transformStyles('.a { background: var(--background-color-primary); }\n').notes[0],
    /^`--background-color-primary` is `--bg-primary` now/,
  );
  assert.deepEqual(
    transformStyles(
      '@theme { --background-color-surface: #fff; }\n.a { color: theme(--text-color-neutral); background: var(--background-color-lesson); }\n',
    ).notes,
    [],
  );
});

test("a colour that takes a part's states away is listed, one under a variant is not", () => {
  const kit = `import { Button as Press } from '@jobber-space/components/button';\nimport { Card } from '@jobber-space/components/card';\n`;
  const { notes } = transformScript(
    `${kit}<Press variant="outline" className={cn('bg-surface text-sm', wide && 'w-full')} />;\n`,
  );

  assert.equal(notes.length, 1);
  assert.match(notes[0], /^`bg-surface` on Button: it wins in every state now/);

  assert.match(
    transformScript(`${kit}<Press variant="ghost" className="text-neutral" />;\n`).notes[0],
    /^`text-neutral` on Button/,
  );
  assert.deepEqual(
    transformScript(
      `${kit}<Press variant="solid" className="text-on-primary hover:bg-primary-hover bg-cover" />;\n<Card className="bg-surface-muted" />;\n<div className="bg-surface" />;\n`,
    ).notes,
    [],
  );
});

test("SidebarBrand's frame and the size of its mark are listed", () => {
  const kit = `import { SidebarBrand } from '@jobber-space/components/sidebar';\n`;
  const { notes } = transformScript(
    `${kit}<SidebarBrand className="border-neutral" mark={<Logo className="size-8" />}>Acme</SidebarBrand>;\n`,
  );

  assert.equal(notes.length, 2);
  assert.match(
    notes[0],
    /^`border-neutral` on SidebarBrand.*`sidebar-collapsed:border-transparent`/,
  );
  assert.match(notes[1], /^SidebarBrand's `mark`/);

  assert.deepEqual(
    transformScript(
      `${kit}<SidebarBrand mark={<Logo className="size-full" />}>Acme</SidebarBrand>;\n`,
    ).notes,
    [],
  );
});

/** Whether a rule of the part's, under a state, sets the property: the rules around it, joined. */
function changesInState(css, slot, property) {
  const around = [];
  let text = '';

  for (const char of css) {
    if (char === '{') {
      around.push(text.trim());
      text = '';
    } else if (char === '}') {
      around.pop();
      text = '';
    } else if (char === ';') {
      const selector = around.filter((rule) => !rule.startsWith('@')).join(' ');

      if (
        text.trim().startsWith(`${property}:`) &&
        selector.includes(`[data-slot='${slot}']`) &&
        /:hover|:active|\[data-(?:checked|highlighted|pressed|selected)/.test(selector)
      ) {
        return true;
      }

      text = '';
    } else {
      text += char;
    }
  }

  return false;
}

test("the colours listed by part are those the part's states change", () => {
  const sheets = [...cssOf('styles/shared/'), ...cssOf('components/')];
  const properties = { bg: 'background-color', border: 'border-color', text: 'color' };
  const slots = { SidebarMenuButton: 'sidebar-nav-item' };

  for (const [part, kinds] of Object.entries(statefulColors)) {
    const slot = slots[part] ?? part.replace(/(?<=.)[A-Z]/g, '-$&').toLowerCase();

    for (const kind of kinds) {
      assert.ok(
        sheets.some((css) => changesInState(css, slot, properties[kind])),
        `${part}: no state of [data-slot='${slot}'] sets ${properties[kind]}`,
      );
    }
  }
});

test('what the notes and the README say to write builds in an app on Tailwind', async () => {
  const styles = new URL('styles/', src).pathname;
  const compiler = await compileCss(
    "@layer ui-sdk;\n@import 'tailwindcss';\n@import './tailwind.css';",
    styles,
  );
  const none = compiler.build([]);
  const css = compiler.build([
    'max-md:scroll-fade-x',
    'focus-visible:focus-ring',
    'md:mask-none',
    'sidebar-collapsed:border-transparent',
  ]);

  assert.doesNotMatch(css, /max-md\\:scroll-fade-x|focus-visible\\:focus-ring/);
  assert.match(css, /\.md\\:mask-none/);
  assert.match(css, /\.sidebar-collapsed\\:border-transparent/);
  assert.doesNotMatch(none, /--background-color-surface\s*:/);
});
