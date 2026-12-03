# @jobber-space/email-components

The parts of a letter for React: the frame, the card, the button, the code, the logo and the text. Every style is
inline and the frame is made of tables, as mail clients need. No letters, no texts and no sending: those are the
project's. Part of [web-kit](https://github.com/Jobber-md/web-kit), by Jobber Space SRL; the other packages of the kit
don't need it.

```sh
pnpm add @jobber-space/email-components react react-dom
```

## A letter

The project makes its parts once, in its own colours:

```tsx
// parts.ts
import { createEmailComponents } from '@jobber-space/email-components';

export const { Button, Card, Footer, Heading, Layout, LinkFallback, Logo, Preheader, Text } =
  createEmailComponents({ colors: { primary: '#0f766e', primaryText: '#115e59' } });
```

and builds its letters from them:

```tsx
import { renderHtml } from '@jobber-space/email-components/render';

import {
  Button,
  Card,
  Footer,
  Heading,
  Layout,
  LinkFallback,
  Logo,
  Preheader,
  Text,
} from './parts';

const html = renderHtml(
  <Layout lang="en" title="Confirm your email">
    <Preheader>One click, and your account is ready.</Preheader>
    <Card>
      <Logo
        logo={{ url: 'https://example.com/email-logo.png', width: 480, height: 120 }}
        alt="Example Shop"
      />
      <Heading>Hello, Ana!</Heading>
      <Text>Confirm your email to finish creating your account.</Text>
      <Button href="https://example.com/confirm">Confirm email</Button>
      <Text tone="muted">The link is valid for 24 hours.</Text>
      <LinkFallback href="https://example.com/confirm">
        The button doesn’t work? Open this link:
      </LinkFallback>
    </Card>
    <Footer>You get this letter because ana@example.com was used to sign up.</Footer>
  </Layout>,
);
```

| Part           | What                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `Layout`       | The frame: a column up to 560px wide. `lang`, `title`                                                    |
| `Preheader`    | The line a mail client shows next to the subject; hidden in the letter                                   |
| `Card`         | The card that holds the letter                                                                           |
| `Logo`         | An image by its address, drawn in its own ratio; `emailLogoBox` tells the size it gets                   |
| `Heading`      | The first line                                                                                           |
| `Text`         | A paragraph; `tone="muted"` is smaller and paler                                                         |
| `Button`       | The letter's one action, a link with Outlook's padding                                                   |
| `LinkFallback` | The button's link written out                                                                            |
| `Code`         | A one-time code, large                                                                                   |
| `Footer`       | The small print under the card                                                                           |
| `/render`      | `renderHtml(letter)` gives the HTML; `RenderedEmail` is the type of a subject with its two bodies        |
| `/preview`     | `previewPage(letters)`, a page of all of a project's letters, for development; `testLogo(width, height)` |

`Preheader`, `Card` and `Footer` go right inside `Layout`: each is a row of its table. The plain text is the
project's to write, in the same order as the letter.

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

The colours are used as given: check that each text reads on its background.

The theme is an argument and not a React context, so the parts work in React's server components too, which have no
context, and one server renders letters of two companies at the same time: each has its own parts.

## On a server

`renderHtml` is `renderToStaticMarkup` of `react-dom/server`, in Node. Next.js refuses that import in the code it bundles
for the server, so a Next.js app that renders letters leaves the package out of the bundle:

```ts
// next.config.ts
serverExternalPackages: ['@jobber-space/email-components'],
```

## Licence

MIT. `Button` and `Preheader` contain code adapted from [React Email](https://github.com/resend/react-email) (MIT,
Copyright 2024 Plus Five Five, Inc); the notice is in their files.
