# @jobber-space/email-components

The parts of a letter as plain functions: the frame, the card, the button, the code, the logo and the text. They return
HTML with inline styles, in tables, as mail clients need. No React and no dependencies: they run on any server. No
letters, no texts and no sending: those are the project's. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other packages of the kit don't
need it.

```sh
pnpm add @jobber-space/email-components
```

## A letter

The project makes its parts once, in its own colours:

```ts
// parts.ts
import { createEmailComponents } from '@jobber-space/email-components';

export const parts = createEmailComponents({
  colors: { primary: '#0f766e', primaryText: '#115e59' },
});
```

and builds its letters from them; `layout` gives the letter's HTML, a string:

```ts
import { parts } from './parts';

const href = 'https://example.com/confirm';
const image = { url: 'https://example.com/email-logo.png', width: 480, height: 120 };

const html = parts.layout({ lang: 'en', title: 'Confirm your email' }, [
  parts.preheader('One click, and your account is ready.'),
  parts.card([
    parts.logo({ logo: image, alt: 'Example Shop' }),
    parts.heading('Hello, Ana!'),
    parts.text('Confirm your email to finish creating your account.'),
    parts.button({ href }, 'Confirm email'),
    parts.mutedText('The link is valid for 24 hours.'),
    parts.linkFallback({ href }, 'The button doesn’t work? Open this link:'),
  ]),
  parts.footer('You get this letter because ana@example.com was used to sign up.'),
]);
```

| Part           | What                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `layout`       | The frame, a column up to 560px wide, and the whole letter's HTML. `lang`, `title`                       |
| `preheader`    | The line a mail client shows next to the subject; hidden in the letter                                   |
| `card`         | The card that holds the letter                                                                           |
| `logo`         | An image by its address, drawn in its own ratio; `emailLogoBox` tells the size it gets                   |
| `heading`      | The first line                                                                                           |
| `text`         | A paragraph                                                                                              |
| `mutedText`    | A smaller and paler paragraph                                                                            |
| `button`       | The letter's one action, a link with Outlook's padding                                                   |
| `linkFallback` | The button's link written out                                                                            |
| `code`         | A one-time code, large                                                                                   |
| `footer`       | The small print under the card                                                                           |
| `element`      | Any other element, for a part of the project's own                                                       |
| `/preview`     | `previewPage(letters)`, a page of all of a project's letters, for development; `testLogo(width, height)` |

`preheader`, `card` and `footer` go right inside `layout`: each is a row of its table. `RenderedEmail` is the type of a
subject with its two bodies. The plain text is the project's to write, in the same order as the letter.

## Safe by default

- **A string is always text.** `&`, `<`, `>` and quotes in it are escaped, so a person's name can't become markup. HTML
  is made by `element` alone, and an object from JSON is refused.
- **Links** are `http:`, `https:`, `mailto:` or `tel:`; **images** `http:`, `https:`, `cid:` or `data:image/`. Any other
  address throws an error, as do scripts, frames and `on…` attributes.
- **Styles are the project's own.** A colour or a font from a person is checked before it gets here.

```ts
import { element } from '@jobber-space/email-components';

parts.text(['Hello, ', element('strong', {}, name), '!']);
```

## Colours and fonts

`createEmailComponents` takes them; what is left out, or `undefined`, keeps its default. The defaults are the neutral
light theme of `@jobber-space/components`.

| Name                                           | Where                              |
| ---------------------------------------------- | ---------------------------------- |
| `colors.page`                                  | around the card, and behind a code |
| `colors.card`, `colors.border`                 | the card                           |
| `colors.text`, `colors.muted`, `colors.subtle` | text, secondary text, small print  |
| `colors.primary`, `colors.onPrimary`           | the button and its label           |
| `colors.primaryText`                           | links                              |
| `fontFamily`, `codeFontFamily`                 | everything, and a code             |

A part made with `element` takes the font from the card or the layout it is in. Outlook on Windows may not pass it into a
table inside: give each cell of one `font-family` and `font-size` of its own.

The colours are used as given: check that each text reads on its background.

One server makes letters of two companies at the same time: each has its own parts.

## Licence

MIT. `button` and `preheader` contain code adapted from [React Email](https://github.com/resend/react-email) (MIT,
Copyright 2024 Plus Five Five, Inc); the notice is in their files.
