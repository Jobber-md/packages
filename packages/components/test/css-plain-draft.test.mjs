import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { draft } from '../scripts/css-plain-draft.mjs';

/*
 * The drafts of the kit's CSS in plain CSS (docs/plain-css-proposal.md, step 2): what a person
 * finishes by hand in step 3 must hold nothing of Tailwind's, and say what it leaves to them.
 */

/** The CSS without its comments, which may name what the code may not hold. */
const code = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

const fixture = `/* The file. */
@layer components {
  /* The part. */
  [data-slot='x'] {
    @apply flex gap-2 px-control-md text-sm leading-6 font-medium focus-ring tabular-nums;
    border-radius: var(--x-radius, theme(--radius-md));

    /* Pressed. */
    @apply active:scale-95 data-open:translate-y-1 shadow-raised focus-visible:ring-2;
    @apply data-selected:ring-2 data-selected:ring-primary pe-[calc(--spacing(1)+var(--x-end,0px))];
  }
}
`;

test('a draft is plain CSS: the scale rem, the theme values, the pairs one property', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'css-plain-draft-')), 'x.css');

  writeFileSync(file, fixture);

  const { css, report } = await draft(file);

  for (const comment of ['/* The file. */', '/* The part. */', '/* Pressed. */']) {
    assert.ok(css.includes(comment), `keeps ${comment}`);
  }

  for (const line of [
    'gap: 0.5rem;',
    'padding-inline: var(--padding-control-md);',
    'font-size: var(--text-sm);',
    'line-height: 1.5rem;',
    'font-weight: 500;',
    'font-variant-numeric: tabular-nums;',
    'border-radius: var(--x-radius, var(--radius-md));',
    'box-shadow: var(--elevation-raised);',
    'box-shadow: 0 0 0 2px currentcolor, var(--elevation-raised);',
    'box-shadow: 0 0 0 2px var(--border-primary), var(--elevation-raised);',
    'padding-inline-end: calc(0.25rem + var(--x-end,0px));',
    'scale: 95%;',
    'translate: 0 0.25rem;',
  ]) {
    assert.ok(css.includes(line), line);
  }

  assert.doesNotMatch(code(css), /@apply|theme\(|--spacing|--tw-/);
  assert.ok(css.includes('`@apply focus-ring`, a shared look'), 'marks the shared look');
  assert.deepEqual(report.uses, [{ look: 'focus-ring', path: "[data-slot='x']" }]);
  assert.equal(report.composed, 5, 'the shadows, the scale and the translate are to check');
  // The text size's line height reads `--tw-leading`, which leading-6 sets: one value, written once.
  assert.equal(css.match(/line-height:/g).length, 1);
  assert.deepEqual(report.dropped, []);
});

test('every file of the kit drafts with nothing of Tailwind left', async () => {
  const { allFiles } = await import('../scripts/css-plain-draft.mjs');

  for (const file of allFiles()) {
    const { css, report } = await draft(file);

    assert.doesNotMatch(code(css), /@(apply|utility|variant|custom-variant|theme)\b/, report.file);
    assert.doesNotMatch(code(css), /theme\(|--spacing|var\(--tw-/, report.file);
  }
});
