import { Button } from '@jobber-space/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@jobber-space/components/card';
import { cardStyles } from '@jobber-space/components/card/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(cardStyles, ['appearance', 'size', 'align', 'divided', 'heading']),
  footer: boolean(true),
};

export const cardStory = defineStory({
  slug: 'card',
  name: 'Card',
  category: 'layout',
  about: 'A panel: header, content and footer; outline or plain, four paddings',
  module: '@jobber-space/components/card',
  imports: 'Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle',
  controls,
  matrix: ['appearance', 'size'],
  render: ({ appearance, size, align, divided, heading, footer }) => (
    <Card appearance={appearance} size={size} align={align} divided={divided} className="w-80">
      <CardHeader>
        <CardTitle size={heading}>Customer care basics</CardTitle>
        <CardDescription>12 questions · 20 minutes</CardDescription>
      </CardHeader>
      <CardContent className="text-md">
        Greeting, listening, and closing a call the client remembers.
      </CardContent>
      {footer && (
        <CardFooter>
          <Button size="sm">Start</Button>
        </CardFooter>
      )}
    </Card>
  ),
  code: (values) =>
    `<Card${attributes(controls, values, ['appearance', 'size', 'align', 'divided'])}>\n  <CardHeader>\n    <CardTitle${attributes(controls, values, ['heading'], { heading: 'size' })}>Customer care basics</CardTitle>\n    <CardDescription>12 questions · 20 minutes</CardDescription>\n  </CardHeader>\n  <CardContent>…</CardContent>${values.footer ? '\n  <CardFooter>\n    <Button size="sm">Start</Button>\n  </CardFooter>' : ''}\n</Card>`,
});
