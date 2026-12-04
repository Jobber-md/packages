import { fileURLToPath } from 'node:url';

import type { OxlintConfig } from 'oxlint';

import recommended from '@jobber-space/oxlint-plugin/recommended';

import { lintBase } from './oxlint-base.js';

export { devAgentImportPatterns, lintBase, recipeImportPatterns } from './oxlint-base.js';

/**
 * The shared lint rules with the kit's plugin (`@jobber-space/oxlint-plugin`) and its recommended
 * rules: the theme's tokens and scale, the components' parts. An absolute path to the plugin, so
 * the configs that spread this one load it too.
 */
const config: OxlintConfig = {
  ...lintBase,
  jsPlugins: [fileURLToPath(import.meta.resolve('@jobber-space/oxlint-plugin'))],
  rules: { ...lintBase.rules, ...recommended },
};

export default config;
