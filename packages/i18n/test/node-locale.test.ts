/*
 * A locale per request on Node (`./node`): requests that overlap each write `m()`'s messages and
 * zod's issues in their own language, and outside any `withLocale` a message stays its key and
 * values, never a language guessed for it.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

import { z } from 'zod';

import { m, setMessageResolver } from '../dist/index.js';
import type { Message } from '../dist/index.js';
import { currentLocale, fromCurrentLocale, withLocale } from '../dist/node.js';
import { translatorFor } from '../dist/translator.js';

const en = {
  errors: {
    required: 'Required',
    'password-too-short': 'At least {min} characters',
  },
};

const ro = {
  errors: {
    required: 'Obligatoriu',
    'password-too-short': 'Cel puțin {min} caractere',
  },
};

// The keys are the test's own catalog's: the engine's `MessageValues` is empty here.
const message = m as unknown as (key: string, values?: object) => Message;
const required = () => message('errors.required');
const tooShort = (min: number) => message('errors.password-too-short', { min });

beforeEach(() => {
  setMessageResolver(fromCurrentLocale(translatorFor({ en, ro })));
});

afterEach(() => {
  setMessageResolver(undefined);
});

/** A request's work, with gaps where another request runs, as a handler awaiting a database. */
async function request(locale: string, gap: number) {
  return withLocale(locale, async () => {
    const seen = [currentLocale()];

    await sleep(gap);
    seen.push(currentLocale());

    const first = required()();

    await sleep(gap);

    return { seen, first, second: tooShort(8)() };
  });
}

test('overlapping requests each write in their own language', async () => {
  // ro starts first and ends last, en runs entirely inside its gaps.
  const [roRequest, enRequest] = await Promise.all([request('ro', 20), request('en', 5)]);

  assert.deepEqual(roRequest, {
    seen: ['ro', 'ro'],
    first: 'Obligatoriu',
    second: 'Cel puțin 8 caractere',
  });

  assert.deepEqual(enRequest, {
    seen: ['en', 'en'],
    first: 'Required',
    second: 'At least 8 characters',
  });
});

test('a nested withLocale wins inside itself, the outer one comes back after it', async () => {
  await withLocale('en', async () => {
    const inner = await withLocale('ro', async () => {
      await sleep(1);

      return required()();
    });

    assert.equal(inner, 'Obligatoriu');
    assert.equal(required()(), 'Required');
  });
});

test('outside withLocale a message stays its key and values', () => {
  assert.equal(currentLocale(), undefined);
  assert.equal(required()(), 'errors.required');
  assert.equal(tooShort(8)(), 'errors.password-too-short{"min":8}');
});

test("a key the catalog lacks stays as it is, in a request's language too", () => {
  withLocale('ro', () => {
    assert.equal(message('errors.unknown')(), 'errors.unknown');
  });
});

test("zod's issues take the language of the request that checks", async () => {
  const schema = z.object({
    password: z.string().min(8, tooShort(8) as never),
    name: z.string({ error: required() as never }),
  });

  const check = (locale: string, gap: number) =>
    withLocale(locale, async () => {
      await sleep(gap);

      const result = await schema.safeParseAsync({ password: 'short' });

      return result.error?.issues.map((issue) => issue.message);
    });

  const [ro, en] = await Promise.all([check('ro', 15), check('en', 1)]);

  assert.deepEqual(ro, ['Cel puțin 8 caractere', 'Obligatoriu']);
  assert.deepEqual(en, ['At least 8 characters', 'Required']);

  // Outside a request, the issue carries the key and values for the client to write.
  const outside = schema.safeParse({ password: 'short' });

  assert.deepEqual(
    outside.error?.issues.map((issue) => issue.message),
    ['errors.password-too-short{"min":8}', 'errors.required'],
  );
});
