'use client';

import { createEmailComponents } from '@jobber-space/email-components';

// A project makes its parts once, in its own colours, and builds every letter from them.
const parts = createEmailComponents({ colors: { primary: '#0f766e', primaryText: '#115e59' } });

/** The letter's HTML, a string: the server sends it as the letter's body. */
function signInCodeLetter(code: string) {
  return parts.layout({ lang: 'en', title: 'Your sign-in code' }, [
    parts.preheader('Your sign-in code, valid for 10 minutes.'),
    parts.card([
      parts.heading('Hello, Ana!'),
      parts.text('Type this code on the page where you were signing in.'),
      parts.code(code),
      parts.mutedText('The code is valid for 10 minutes. Wasn’t it you? Change your password.'),
    ]),
    parts.footer('You get this letter because someone signed in as ana@example.com.'),
  ]);
}

export default function SignInCode() {
  return (
    // Shown in a frame of its own, the very HTML a mail client would get.
    <iframe
      title="Sign-in code letter"
      srcDoc={signInCodeLetter('482913')}
      sandbox="allow-popups"
      className="h-120 w-full max-w-170 rounded-lg border border-neutral"
    />
  );
}
