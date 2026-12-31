# @jobber-space/search-params

A page's address read and written through its zod schema: a parameter's name, type, limits and default live in one
place. Plain functions, no React and no framework: a server, a link and a browser use them alike. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other packages of the kit don't
need it.

```sh
pnpm add @jobber-space/search-params zod
```

`zod` 4 is a peer dependency. A schema may come from `zod` or from `zod/mini`.

## Using it

```ts
import * as z from 'zod';

import { readSearchParams, searchParamsQuery } from '@jobber-space/search-params';

const booksAddress = z.object({
  search: z.string().trim().max(100).optional(),
  genre: z.enum(['novel', 'poetry']).optional(),
  inStock: z.stringbool().default(false),
  page: z.coerce.number().int().min(1).default(1),
});

// /books?search=sea&page=abc, in a Next.js page
const params = await readSearchParams(booksAddress, searchParams);
// { search: 'sea', genre: undefined, inStock: false, page: 1 }

const query = searchParamsQuery(booksAddress, { ...params, genre: 'novel' });
// { search: 'sea', genre: 'novel' }
```

| Function                                               | What it does                                                                                                          |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `readSearchParams(schema, searchParams, keys?)`        | The values of a page's `searchParams`, an object or its promise, as Next.js gives them. Asynchronous.                 |
| `readQuery(schema, urlSearchParams, keys?)`            | The same from a `URLSearchParams`: `useSearchParams()`, `new URL(url).searchParams`.                                  |
| `searchParamsQuery(schema, values, keys?)`             | The address for these values, an object of strings: a link's `query`, or `new URLSearchParams(…)`.                    |
| `changeQuery(schema, urlSearchParams, changes, keys?)` | A new `URLSearchParams` with these fields changed and every other parameter kept, also those the schema doesn't have. |

## What it reads

- **A parameter that is absent, empty (`?page=`) or refused by the schema (`?page=abc`)** reads as the field's default,
  else as `undefined`: an address someone typed or an old link never fails a page.
- **A parameter given twice** reads as its first value.
- **Each field is read on its own:** a check of the whole object (`z.object(…).refine(…)`) doesn't run.

## What it writes

- **A default stays out of the address,** as an empty text, `null` and `undefined` do. In `changeQuery` they take the
  parameter out, and a field that `changes` doesn't name stays as it is:

  ```ts
  const query = new URLSearchParams('genre=novel&page=4&tab=reviews');

  changeQuery(booksAddress, query, { genre: 'poetry', page: null }).toString();
  // 'genre=poetry&tab=reviews'
  ```

- **The values aren't checked:** what a link sets is the code's own, and its types are the schema's.

## Shorter names

`keys` gives a field another name in the address. Pass the same one to every call:

```ts
const keys = { search: 'q' };

await readSearchParams(booksAddress, searchParams, keys); // reads ?q=sea
searchParamsQuery(booksAddress, { search: 'sea' }, keys); // { q: 'sea' }
```

## Fields

A field is a text, an enum, a number or a boolean; an array or an object is a type error, as an address has no one shape
for it. An address holds texts, so the schema turns them into the rest:

- **A number** is `z.coerce.number()`.
- **A boolean** is `z.stringbool()`. `z.boolean()` refuses every text, and `z.coerce.boolean()` reads `false` as `true`.
- **A text** is `z.string()`. `z.coerce.string()` reads an absent parameter as the text `undefined`.
- **An asynchronous check** (an `async` refinement) throws: the address is read at once.

## License

MIT
