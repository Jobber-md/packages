#!/usr/bin/env node
/*
 * Screenshots of every story, to tell whether a change to the kit's styles changed how it looks.
 *
 *   node scripts/visual.mjs capture <name>      every story's preview into .visual/<name>/
 *   node scripts/visual.mjs capture <name> --theme retro
 *                                               the same, in one of the playground's themes (src/themes/)
 *   node scripts/visual.mjs compare <a> <b>     what differs between two captures, into .visual/diff/
 *
 * It opens the playground that runs at PLAYGROUND_URL (http://localhost:3200, `pnpm dev`) in the
 * Chrome installed on the machine, so nothing is downloaded. A story is shot with its first values,
 * with each other value of an options control, with each boolean control turned over, and, when it
 * has both, with every variant against every tone; each in light and in dark. A page with a document
 * also has each of its examples shot, once (`<slug>/example-<id>`). Screenshots never go
 * into git (`.visual/` is ignored): a PR describes what differs, and shows it in its description.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import pixelmatch from 'pixelmatch';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';

const root = new URL('../.visual/', import.meta.url).pathname;

const base = process.env.PLAYGROUND_URL ?? 'http://localhost:3200';

const schemes = ['light', 'dark'];

// Pages at once: more makes `next dev` compile slower than it saves.
const workers = Number(process.env.VISUAL_WORKERS ?? 4);

/** Every state a story is shot in, as the query of its address. */
function casesOf(controls) {
  const cases = new Map([['', {}]]);

  const add = (values) => {
    const query = new URLSearchParams(values).toString();

    cases.set(query, values);
  };

  for (const [key, control] of Object.entries(controls)) {
    if (control.kind === 'options') {
      for (const option of control.options) {
        if (option !== control.initial) {
          add({ [key]: option });
        }
      }
    }

    if (control.kind === 'boolean') {
      add({ [key]: String(!control.initial) });
    }
  }

  const { variant, tone } = controls;

  if (variant?.kind === 'options' && tone?.kind === 'options') {
    for (const v of variant.options) {
      for (const t of tone.options) {
        add({ variant: v, tone: t });
      }
    }
  }

  return [...cases.keys()];
}

function fileOf(slug, query, scheme) {
  const name = query === '' ? 'default' : query.replaceAll('&', '_').replaceAll('=', '-');

  return join(slug, `${name}.${scheme}.png`);
}

async function capture(name, theme) {
  const out = join(root, name);
  const response = await fetch(`${base}/catalog.json`);

  if (!response.ok) {
    throw new Error(`${base}/catalog.json answered ${response.status}: is the playground running?`);
  }

  const stories = await response.json();
  const jobs = stories.flatMap(({ slug, controls }) =>
    casesOf(controls).flatMap((query) => schemes.map((scheme) => ({ slug, query, scheme }))),
  );

  await rm(out, { recursive: true, force: true });

  const browser = await chromium.launch({ channel: 'chrome' });
  const failures = [];
  let done = 0;

  const run = async (scheme) => {
    const context = await browser.newContext({
      colorScheme: scheme,
      reducedMotion: 'reduce',
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 1,
    });

    if (theme) {
      // Where src/shell/playground-theme.ts keeps the choice.
      await context.addInitScript((value) => {
        // An example's sandboxed frame (a letter's preview) runs this too, and has no storage.
        if (window === window.top) {
          localStorage.setItem('playground-theme', value);
        }
      }, theme);
    }

    const page = await context.newPage();

    return { context, page };
  };

  const pages = Object.fromEntries(
    await Promise.all(
      schemes.map(async (scheme) => [
        scheme,
        await Promise.all(Array.from({ length: Math.ceil(workers / 2) }, () => run(scheme))),
      ]),
    ),
  );

  const queues = Object.fromEntries(
    schemes.map((scheme) => [scheme, jobs.filter((job) => job.scheme === scheme)]),
  );

  const worker = async ({ page }, queue) => {
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
      const file = join(out, fileOf(job.slug, job.query, job.scheme));

      try {
        await page.goto(`${base}/components/${job.slug}${job.query ? `?${job.query}` : ''}`, {
          waitUntil: 'networkidle',
        });

        const preview = page.locator('section[aria-label="Preview"]');

        await preview.waitFor();
        await page.evaluate(() => document.fonts.ready);
        await mkdir(join(out, job.slug), { recursive: true });
        await preview.screenshot({ path: file, animations: 'disabled', caret: 'hide' });

        // A document's examples don't take the controls, so they are shot once, with the first values.
        if (job.query === '') {
          for (const example of await page.locator('[data-example]').all()) {
            const id = await example.getAttribute('data-example');

            await example.screenshot({
              path: join(out, job.slug, `example-${id}.${job.scheme}.png`),
              animations: 'disabled',
              caret: 'hide',
            });
          }
        }
      } catch (error) {
        failures.push(`${job.slug}?${job.query} (${job.scheme}): ${error.message.split('\n')[0]}`);
      }

      done += 1;

      if (done % 50 === 0) {
        console.log(`${done} / ${jobs.length}`);
      }
    }
  };

  await Promise.all(
    schemes.flatMap((scheme) => pages[scheme].map((entry) => worker(entry, queues[scheme]))),
  );
  await browser.close();

  console.log(`${done - failures.length} screenshots in ${out}`);

  if (failures.length > 0) {
    console.error(`${failures.length} failed:\n${failures.join('\n')}`);
    process.exitCode = 1;
  }
}

async function files(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.png'))
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1));
}

async function compare(a, b) {
  const left = join(root, a);
  const right = join(root, b);
  const out = join(root, 'diff');
  const [before, after] = await Promise.all([files(left), files(right)]);
  const afterSet = new Set(after);
  const changed = [];
  const missing = before.filter((file) => !afterSet.has(file));
  const added = after.filter((file) => !before.includes(file));

  await rm(out, { recursive: true, force: true });

  for (const file of before.filter((name) => afterSet.has(name))) {
    const [one, two] = await Promise.all([
      readFile(join(left, file)).then((data) => PNG.sync.read(data)),
      readFile(join(right, file)).then((data) => PNG.sync.read(data)),
    ]);

    if (one.width !== two.width || one.height !== two.height) {
      changed.push(`${file}: ${one.width}×${one.height} → ${two.width}×${two.height}`);
      continue;
    }

    const diff = new PNG({ width: one.width, height: one.height });
    const pixels = pixelmatch(one.data, two.data, diff.data, one.width, one.height, {
      threshold: 0.1,
    });

    if (pixels > 0) {
      changed.push(`${file}: ${pixels} px`);
      await mkdir(join(out, file, '..'), { recursive: true });
      await writeFile(join(out, file), PNG.sync.write(diff));
    }
  }

  const groups = [
    { title: 'Changed', list: changed },
    { title: `Only in ${a}`, list: missing },
    { title: `Only in ${b}`, list: added },
  ];

  for (const { title, list } of groups) {
    if (list.length > 0) {
      console.log(`${title} (${list.length}):\n  ${list.join('\n  ')}`);
    }
  }

  console.log(
    changed.length + missing.length + added.length === 0
      ? `No difference in ${before.length} screenshots.`
      : `Diffs in ${out}`,
  );

  if (changed.length + missing.length + added.length > 0) {
    process.exitCode = 1;
  }
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { theme: { type: 'string' } },
});
const [command, ...names] = positionals;

if (command === 'capture' && names.length === 1) {
  await capture(names[0], values.theme);
} else if (command === 'compare' && names.length === 2) {
  await compare(names[0], names[1]);
} else {
  console.error('Usage: visual.mjs capture <name> [--theme <theme>] | compare <a> <b>');
  process.exitCode = 2;
}
