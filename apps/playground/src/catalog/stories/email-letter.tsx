import { options } from '../controls';
import { EmailLetterDemo } from '../demos/email-letter-demo';
import { defineStory } from '../story';

const controls = {
  show: options(['link letter', 'code letter', 'parts']),
  logo: options(['wide', 'square', 'tall']),
  theme: options(['default', 'teal']),
  width: options(['desktop', 'phone']),
};

export const emailLetterStory = defineStory({
  slug: 'email-letter',
  name: 'Email letter',
  category: 'email',
  about:
    'The parts of a letter, with inline styles for mail clients, and whole letters built from them (@jobber-space/email-components)',
  module: '@jobber-space/email-components',
  imports: 'createEmailComponents',
  controls,
  render: (values) => <EmailLetterDemo {...values} />,
  code: ({ show, theme }) => {
    const action =
      show === 'code letter'
        ? '<Code>482913</Code>'
        : '<Button href={href}>Confirm email</Button>\n    <LinkFallback href={href}>The button doesn’t work? Open this link:</LinkFallback>';
    const look =
      theme === 'teal' ? "{ colors: { primary: '#0f766e', primaryText: '#115e59' } }" : '';

    return `const { Button, Card, Code, Footer, Heading, Layout, LinkFallback, Logo, Preheader, Text } =\n  createEmailComponents(${look});\n\n<Layout lang="en" title={subject}>\n  <Preheader>…</Preheader>\n  <Card>\n    <Logo logo={logo} alt="Example Shop" />\n    <Heading>Hello, Ana!</Heading>\n    <Text>…</Text>\n    ${action}\n    <Text tone="muted">…</Text>\n  </Card>\n  <Footer>…</Footer>\n</Layout>`;
  },
});
