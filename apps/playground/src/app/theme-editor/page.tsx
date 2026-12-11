import { FoundationPage } from '#/foundations/foundation-page';
import { foundationMetadata } from '#/foundations/foundations';
import { ThemeEditor } from '#/foundations/theme-editor';

export const metadata = foundationMetadata('theme-editor');

export default function ThemeEditorPage() {
  return (
    <FoundationPage slug="theme-editor">
      <ThemeEditor />
    </FoundationPage>
  );
}
