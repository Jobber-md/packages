/**
 * The rules of a Next.js app on @jobber-space/i18n-next, as errors: spread beside `recommended`.
 *
 *   import recommended from '@jobber-space/oxlint-plugin/recommended';
 *   import next from '@jobber-space/oxlint-plugin/next';
 *
 *   export default defineConfig({
 *     jsPlugins: ['@jobber-space/oxlint-plugin'],
 *     rules: { ...recommended, ...next },
 *   });
 */
const next = {
  // One useTranslations() or getTranslations() per function, with the whole keys.
  'jobber-space/one-translator': 'error',
  // generateMetadata: a blank line before `return {`, the object over several lines.
  'jobber-space/metadata-shape': 'error',
  // A client component names a language through useLanguageName(), the same in every browser.
  'jobber-space/client-language-name': 'error',
} as const;

export default next;
