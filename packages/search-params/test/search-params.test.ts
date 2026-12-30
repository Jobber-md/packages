import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';
import * as mini from 'zod/mini';

import {
  changeQuery,
  readQuery,
  readSearchParams,
  searchParamsQuery,
} from '@jobber-space/search-params';
import type {
  ScalarShape,
  SearchParamsKeys,
  SearchParamsValues,
} from '@jobber-space/search-params';

const books = z.object({
  search: z.string().trim().max(20).optional(),
  genre: z.enum(['novel', 'poetry']).optional(),
  inStock: z.stringbool().default(false),
  page: z.coerce.number().int().min(1).default(1),
});

const miniBooks = mini.object({
  search: mini.optional(mini.string().check(mini.trim(), mini.maxLength(20))),
  genre: mini.optional(mini.enum(['novel', 'poetry'])),
  inStock: mini._default(mini.stringbool(), false),
  page: mini._default(mini.coerce.number().check(mini.int(), mini.minimum(1)), 1),
});

const NOTHING = { search: undefined, genre: undefined, inStock: false, page: 1 };

const read = (query: string) => readQuery(books, new URLSearchParams(query));

test('an address reads as typed values', () => {
  const values = read('search=+sea+&genre=novel&inStock=true&page=3');

  assert.deepEqual(values, { search: 'sea', genre: 'novel', inStock: true, page: 3 });

  // The types are the schema's.
  const page: number = values.page;
  const genre: 'novel' | 'poetry' | undefined = values.genre;

  assert.deepEqual([page, genre], [3, 'novel']);
});

test('an absent, an empty and a refused parameter read as the default or undefined', () => {
  assert.deepEqual(read(''), NOTHING);
  assert.deepEqual(read('search=&genre=&inStock=&page='), NOTHING);
  assert.deepEqual(read('search=+++&genre=map&inStock=perhaps&page=abc'), NOTHING);
  assert.deepEqual(read('page=0'), NOTHING);
});

test('an empty number is absent, not 0', () => {
  const schema = z.object({ from: z.coerce.number().optional() });

  assert.deepEqual(readQuery(schema, new URLSearchParams('from=')), { from: undefined });
  assert.deepEqual(readQuery(schema, new URLSearchParams('from=0')), { from: 0 });
});

test('a parameter the schema does not have is left out', () => {
  assert.deepEqual(read('utm_source=letter'), NOTHING);
});

test("a page's searchParams, given or promised, read as the address does", async () => {
  const expected = { ...NOTHING, genre: 'poetry', page: 2 };

  assert.deepEqual(await readSearchParams(books, { genre: 'poetry', page: '2' }), expected);
  assert.deepEqual(
    await readSearchParams(books, Promise.resolve({ genre: 'poetry', page: '2' })),
    expected,
  );
});

test('a parameter given twice reads as its first value', async () => {
  assert.equal((await readSearchParams(books, { page: ['2', '5'] })).page, 2);
  assert.equal(read('page=2&page=5').page, 2);
});

test('a link has no defaults, no empty values and no unset ones', () => {
  assert.deepEqual(
    searchParamsQuery(books, { search: 'sea', genre: null, inStock: true, page: 2 }),
    { search: 'sea', inStock: 'true', page: '2' },
  );
  assert.deepEqual(
    searchParamsQuery(books, { search: '', genre: undefined, inStock: false, page: 1 }),
    {},
  );
});

test('a link reads back as the values it was made of', () => {
  const values = { search: 'a & b', genre: 'novel', inStock: true, page: 7 } as const;
  const query = new URLSearchParams(searchParamsQuery(books, values));

  assert.deepEqual(readQuery(books, query), values);
});

test('a value other than a default of true is written', () => {
  const schema = z.object({ inStock: z.stringbool().default(true) });
  const query = searchParamsQuery(schema, { inStock: false });

  assert.deepEqual(query, { inStock: 'false' });
  assert.deepEqual(readQuery(schema, new URLSearchParams(query)), { inStock: false });
  assert.deepEqual(searchParamsQuery(schema, { inStock: true }), {});
});

test('a change keeps the rest of the address and the query it was given', () => {
  const query = new URLSearchParams('search=sea&page=4&tab=reviews');

  assert.equal(
    changeQuery(books, query, { genre: 'novel', page: null }).toString(),
    'search=sea&tab=reviews&genre=novel',
  );
  assert.equal(changeQuery(books, query, { search: '', page: 1 }).toString(), 'tab=reviews');
  assert.equal(changeQuery(books, query, { search: undefined }).toString(), 'page=4&tab=reviews');
  assert.equal(changeQuery(books, query, {}).toString(), 'search=sea&page=4&tab=reviews');
  assert.equal(query.toString(), 'search=sea&page=4&tab=reviews');
});

test('keys give shorter names in the address', async () => {
  const keys = { search: 'q', page: 'p' };

  assert.deepEqual(readQuery(books, new URLSearchParams('q=sea&p=2'), keys), {
    ...NOTHING,
    search: 'sea',
    page: 2,
  });
  assert.equal((await readSearchParams(books, { q: 'sea', search: 'no' }, keys)).search, 'sea');
  assert.deepEqual(searchParamsQuery(books, { search: 'sea', page: 2 }, keys), {
    q: 'sea',
    p: '2',
  });
  assert.equal(
    changeQuery(
      books,
      new URLSearchParams('q=sea&p=2'),
      { search: null, page: 3 },
      keys,
    ).toString(),
    'p=3',
  );
});

test('a schema of zod/mini works as one of zod', async () => {
  const query = new URLSearchParams('search=sea&page=abc');
  const values = readQuery(miniBooks, query);
  const page: number = values.page;

  assert.equal(page, 1);
  assert.deepEqual(values, { ...NOTHING, search: 'sea' });
  assert.deepEqual(await readSearchParams(miniBooks, {}), NOTHING);
  assert.deepEqual(searchParamsQuery(miniBooks, { inStock: true, page: 1 }), { inStock: 'true' });
  assert.equal(changeQuery(miniBooks, query, { page: 1 }).toString(), 'search=sea');
});

function moved<S extends ScalarShape>(
  schema: z.ZodObject<S>,
  changes: SearchParamsValues<S>,
  keys?: SearchParamsKeys<S>,
) {
  return readQuery(schema, changeQuery(schema, new URLSearchParams('p=4'), changes, keys), keys);
}

function miniMoved<S extends ScalarShape>(
  schema: mini.ZodMiniObject<S>,
  changes: SearchParamsValues<S>,
  keys?: SearchParamsKeys<S>,
) {
  return readQuery(schema, changeQuery(schema, new URLSearchParams('p=4'), changes, keys), keys);
}

test("an app's own function, generic in the schema, passes it on", () => {
  const page: number = moved(books, { page: 5 }, { page: 'p' }).page;
  const miniPage: number = miniMoved(miniBooks, { page: null }, { page: 'p' }).page;

  assert.deepEqual([page, miniPage], [5, 1]);
});

test('a strict schema works too', () => {
  const schema = z.strictObject({ page: z.coerce.number().default(1) });

  assert.deepEqual(readQuery(schema, new URLSearchParams('page=2&tab=reviews')), { page: 2 });
});

test('a default counts however the schema writes it', () => {
  const fields: z.ZodType<number | undefined>[] = [
    z.coerce.number().default(1),
    z.coerce.number().prefault(1),
    z.coerce.number().catch(1),
    z.coerce.number().default(1).optional(),
  ];

  for (const page of fields) {
    const schema = z.object({ page });

    assert.deepEqual(readQuery(schema, new URLSearchParams()), { page: 1 });
    assert.deepEqual(readQuery(schema, new URLSearchParams('page=abc')), { page: 1 });
    assert.deepEqual(searchParamsQuery(schema, { page: 1 }), {});
    assert.deepEqual(searchParamsQuery(schema, { page: 2 }), { page: '2' });
  }
});

test('what the address has no shape for is a type error', () => {
  const query = new URLSearchParams();

  // @ts-expect-error An array has no shape in the address.
  readQuery(z.object({ tags: z.array(z.string()).optional() }), query);
  // @ts-expect-error Nor has an object.
  readQuery(mini.object({ range: mini.optional(mini.object({ from: mini.string() })) }), query);
  // @ts-expect-error A value of another type.
  searchParamsQuery(books, { page: 'two' });
  // @ts-expect-error A field the schema doesn't have.
  searchParamsQuery(books, { author: 'Ana' });

  // @ts-expect-error Nor is it among the values.
  const { author } = readQuery(books, query);

  assert.equal(author, undefined);
});
