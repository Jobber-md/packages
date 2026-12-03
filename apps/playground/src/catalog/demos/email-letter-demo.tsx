'use client';

import type { ReactNode } from 'react';

import { createEmailComponents } from '@jobber-space/email-components';
import { testLogo } from '@jobber-space/email-components/preview';
import { renderHtml } from '@jobber-space/email-components/render';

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
const footer = 'You get this letter because ana@example.com was used to sign up for Example Shop.';

export interface EmailLetterDemoProps {
  show: 'link letter' | 'code letter' | 'parts';
  logo: keyof typeof logos;
  theme: keyof typeof themes;
  width: 'desktop' | 'phone';
}

function letter(
  { Button, Card, Code, Footer, Heading, LinkFallback, Preheader, Text }: Parts,
  show: 'link letter' | 'code letter',
  logo: ReactNode,
) {
  return show === 'link letter' ? (
    <>
      <Preheader>One click, and your account is ready.</Preheader>
      <Card>
        {logo}
        <Heading>Hello, Ana!</Heading>
        <Text>Confirm your email to finish creating your account.</Text>
        <Button href={href}>Confirm email</Button>
        <Text tone="muted">The link is valid for 24 hours.</Text>
        <LinkFallback href={href}>The button doesn’t work? Open this link:</LinkFallback>
      </Card>
      <Footer>{footer}</Footer>
    </>
  ) : (
    <>
      <Preheader>Your sign-in code, valid for 10 minutes.</Preheader>
      <Card>
        {logo}
        <Heading>Hello, Ana!</Heading>
        <Text>Type this code on the page where you were signing in.</Text>
        <Code>482913</Code>
        <Text tone="muted">The code is valid for 10 minutes.</Text>
        <Text tone="muted">Wasn’t it you? Change your password.</Text>
      </Card>
      <Footer>{footer}</Footer>
    </>
  );
}

/** Every part that shows, under its name; a Card and a Footer are rows of the Layout's table. */
function partSamples(
  { Button, Card, Code, Footer, Heading, LinkFallback, Text }: Parts,
  logo: ReactNode,
) {
  const samples: [name: string, sample: ReactNode][] = [
    ['Logo', logo],
    ['Heading', <Heading key="heading">Hello, Ana!</Heading>],
    ['Text', <Text key="text">Confirm your email to finish creating your account.</Text>],
    [
      'Text tone="muted"',
      <Text key="muted" tone="muted">
        The link is valid for 24 hours.
      </Text>,
    ],
    [
      'Button',
      <Button key="button" href={href}>
        Confirm email
      </Button>,
    ],
    [
      'LinkFallback',
      <LinkFallback key="fallback" href={href}>
        The button doesn’t work? Open this link:
      </LinkFallback>,
    ],
    ['Code', <Code key="code">482913</Code>],
  ];

  return (
    <>
      <Footer>Card</Footer>
      <Card>
        {samples.map(([name, sample]) => (
          <div key={name}>
            <Text tone="muted">{name}</Text>
            {sample}
          </div>
        ))}
      </Card>
      <Footer>Footer: {footer}</Footer>
    </>
  );
}

/** A letter in a frame of its own, the very HTML a mail client would get. */
export function EmailLetterDemo({ show, logo, theme, width }: EmailLetterDemoProps) {
  const parts = themes[theme];
  const { Layout, Logo } = parts;
  const image = <Logo logo={logos[logo]} alt="Example Shop" />;

  const html = renderHtml(
    <Layout lang="en" title="Confirm your email">
      {show === 'parts' ? partSamples(parts, image) : letter(parts, show, image)}
    </Layout>,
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
