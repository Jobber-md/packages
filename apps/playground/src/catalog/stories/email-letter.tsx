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
        ? "code('482913'),"
        : "button({ href }, 'Confirm email'),\n    linkFallback({ href }, 'The button doesn’t work? Open this link:'),";
    const look =
      theme === 'teal' ? "{ colors: { primary: '#0f766e', primaryText: '#115e59' } }" : '';

    return `const { button, card, code, footer, heading, layout, linkFallback, logo, mutedText, preheader, text } =\n  createEmailComponents(${look});\n\nconst html = layout({ lang: 'en', title: subject }, [\n  preheader('…'),\n  card([\n    logo({ logo: image, alt: 'Example Shop' }),\n    heading('Hello, Ana!'),\n    text('…'),\n    ${action}\n    mutedText('…'),\n  ]),\n  footer('…'),\n]);`;
  },
});
