import { createEmailComponents, element } from '@jobber-space/email-components';
import type { Html } from '@jobber-space/email-components';
import { testLogo } from '@jobber-space/email-components/preview';

const logos = {
  wide: testLogo(480, 120),
  square: testLogo(240, 240),
  tall: testLogo(120, 240),
};

const themes = {
  default: createEmailComponents(),
  teal: createEmailComponents({ colors: { primary: '#0f766e', primaryText: '#115e59' } }),
};

type Parts = (typeof themes)['default'];

const href = 'https://example.com/confirm?token=0123456789abcdef';
const why = 'You get this letter because ana@example.com was used to sign up for Example Shop.';

export interface EmailLetterDemoProps {
  show: 'link letter' | 'code letter' | 'parts';
  logo: keyof typeof logos;
  theme: keyof typeof themes;
  width: 'desktop' | 'phone';
}

function linkLetter(parts: Parts, image: Html): Html[] {
  const { button, card, footer, heading, linkFallback, mutedText, preheader, text } = parts;

  return [
    preheader('One click, and your account is ready.'),
    card([
      image,
      heading('Hello, Ana!'),
      text('Confirm your email to finish creating your account.'),
      button({ href }, 'Confirm email'),
      mutedText('The link is valid for 24 hours.'),
      linkFallback({ href }, 'The button doesn’t work? Open this link:'),
    ]),
    footer(why),
  ];
}

function codeLetter(parts: Parts, image: Html): Html[] {
  const { card, code, footer, heading, mutedText, preheader, text } = parts;

  return [
    preheader('Your sign-in code, valid for 10 minutes.'),
    card([
      image,
      heading('Hello, Ana!'),
      text('Type this code on the page where you were signing in.'),
      code('482913'),
      mutedText('The code is valid for 10 minutes.'),
      mutedText('Wasn’t it you? Change your password.'),
    ]),
    footer(why),
  ];
}

/** Every part that shows, under its name. */
function partSamples(parts: Parts, image: Html): Html[] {
  const { button, card, code, footer, heading, linkFallback, mutedText, text } = parts;

  const samples: [name: string, sample: Html][] = [
    ['logo', image],
    ['heading', heading('Hello, Ana!')],
    ['text', text(['Confirm your email, ', element('strong', {}, 'Ana'), ', to finish.'])],
    ['mutedText', mutedText('The link is valid for 24 hours.')],
    ['button', button({ href }, 'Confirm email')],
    ['linkFallback', linkFallback({ href }, 'The button doesn’t work? Open this link:')],
    ['code', code('482913')],
  ];

  return [
    footer('card'),
    card(samples.map(([name, sample]) => [mutedText(name), sample])),
    footer(`footer: ${why}`),
  ];
}

const letters = { 'link letter': linkLetter, 'code letter': codeLetter, parts: partSamples };

/** A letter in a frame of its own, the very HTML a mail client would get. */
export function EmailLetterDemo({ show, logo, theme, width }: EmailLetterDemoProps) {
  const parts = themes[theme];
  const image = parts.logo({ logo: logos[logo], alt: 'Example Shop' });
  const html = parts.layout(
    { lang: 'en', title: 'Confirm your email' },
    letters[show](parts, image),
  );

  return (
    <iframe
      title={show === 'parts' ? 'The parts of a letter' : `A whole letter: ${show}`}
      srcDoc={html}
      sandbox="allow-popups"
      style={{ width: width === 'phone' ? 375 : 680 }}
      className="h-170 max-w-full shrink-0 rounded-lg border border-neutral"
    />
  );
}
