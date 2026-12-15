import { ComponentTokensFoundation } from '#/foundations/component-tokens-foundation';
import { FoundationPage } from '#/foundations/foundation-page';
import { foundationMetadata } from '#/foundations/foundations';

export const metadata = foundationMetadata('component-tokens');

export default function ComponentTokensPage() {
  return (
    <FoundationPage slug="component-tokens">
      <ComponentTokensFoundation />
    </FoundationPage>
  );
}
