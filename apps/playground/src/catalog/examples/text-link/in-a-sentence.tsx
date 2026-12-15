'use client';

import { TextLink } from '@jobber-space/components/text-link';

export default function InASentence() {
  return (
    <p className="max-w-sm text-md text-neutral">
      By creating an account you agree to the <TextLink href="#terms">terms of service</TextLink>{' '}
      and the <TextLink href="#privacy">privacy policy</TextLink>.
    </p>
  );
}
