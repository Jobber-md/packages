# @jobber-space/password-strength

How hard a password is to guess, by a small check: a list of 5000 common passwords, and rules for what people do with
them. No dependencies, no languages, no React. The same check runs in a form and on the server that decides. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other packages of the kit don't
need it.

```sh
pnpm add @jobber-space/password-strength
```

## Using it

```ts
import { loadPasswordEstimator } from '@jobber-space/password-strength';

// Once; about 24 KB compressed, loaded when this is called.
const estimate = await loadPasswordEstimator();

estimate('Password1!'); // { score: 0, reason: 'common' }
estimate('Popescu77!', ['Ana Popescu', 'ana@example.com']); // { score: 1, reason: 'personal' }
estimate('Correct-Horse-Battery9'); // { score: 4, reason: null }
```

- **`score`**: 0 too easy to guess, 1 weak, 2 fair, 3 strong, 4 very strong. Refuse a new password below `PASSWORD_MIN_SCORE` (2).
- **`reason`**: what weakens it most, for the project to say in its own words: `personal`, `common`, `repeat`,
  `sequence` (also keys in a row), `date`, `short`; null from 3 up.
- **The second argument** is what is known of the person: name, email, company.

Load it the first time a new password is typed, not with the form:

```ts
let estimator: ReturnType<typeof loadPasswordEstimator> | undefined;

export const getEstimator = () => (estimator ??= loadPasswordEstimator());
```

## For one project

```ts
const estimate = await loadPasswordEstimator({
  // Easy to guess here: the product, the city, a local word for "password".
  words: ['example', 'chisinau', 'parola', 'пароль'],
  // Rows of keys besides QWERTY's.
  rows: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'],
});
```

`createPasswordEstimator({ common })` takes a list of the project's own instead of this one.

## What it doesn't know

Dictionaries of languages and lists of names: it refuses fewer passwords made of one rare word or name than zxcvbn does,
and weighs 24 KB instead of hundreds. Give the words that matter in `words`, ask for a longer password, and limit how
often a password may be tried: no meter replaces that.
