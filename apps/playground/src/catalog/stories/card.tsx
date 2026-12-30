import { Button } from '@jobber-space/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@jobber-space/components/card';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(themeVariants.card.variant),
  size: look(themeVariants.card.size),
  layout: look(themeVariants.card.layout),
  divided: boolean(false),
  heading: look(themeVariants['card-title'].size),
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
  render: ({ variant, size, layout, divided, heading, footer }) => (
    <Card
      variant={given(variant)}
      size={given(size)}
      layout={given(layout)}
      divided={divided}
      className="w-80"
    >
      <CardHeader>
        <CardTitle size={given(heading)}>Customer care basics</CardTitle>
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
    `<Card${attributes(controls, values, ['variant', 'size', 'layout', 'divided'])}>\n  <CardHeader>\n    <CardTitle${attributes(controls, values, ['heading'], { heading: 'size' })}>Customer care basics</CardTitle>\n    <CardDescription>12 questions · 20 minutes</CardDescription>\n  </CardHeader>\n  <CardContent>…</CardContent>${values.footer ? '\n  <CardFooter>\n    <Button size="sm">Start</Button>\n  </CardFooter>' : ''}\n</Card>`,
});
