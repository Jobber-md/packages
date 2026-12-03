import { createButton } from './components/button.js';
import { createCode } from './components/code.js';
import { createHeading } from './components/heading.js';
import { createLinkFallback } from './components/link-fallback.js';
import { createLogo } from './components/logo.js';
import { createMutedText, createText } from './components/text.js';
import { createCard } from './layouts/card.js';
import { createFooter } from './layouts/footer.js';
import { createLayout } from './layouts/layout.js';
import { createPreheader } from './layouts/preheader.js';
import { emailTheme } from './theme.js';
import type { EmailThemeOverrides } from './theme.js';

/**
 * The parts of a letter in a project's colours and fonts, called once for a project. No state
 * is shared, so letters in different themes are made side by side.
 */
export function createEmailComponents(overrides?: EmailThemeOverrides) {
  const theme = emailTheme(overrides);

  return {
    button: createButton(theme),
    card: createCard(theme),
    code: createCode(theme),
    footer: createFooter(theme),
    heading: createHeading(theme),
    layout: createLayout(theme),
    linkFallback: createLinkFallback(theme),
    logo: createLogo(theme),
    mutedText: createMutedText(theme),
    preheader: createPreheader(),
    text: createText(theme),
  };
}
