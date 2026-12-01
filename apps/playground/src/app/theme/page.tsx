import { FoundationPage } from '#/foundations/foundation-page';
import { foundationMetadata } from '#/foundations/foundations';
import { ThemeFoundation } from '#/foundations/theme-foundation';

export const metadata = foundationMetadata('theme');

export default function ThemePage() {
  return (
    <FoundationPage slug="theme">
      <ThemeFoundation />
    </FoundationPage>
  );
}
