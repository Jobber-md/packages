import { createButton } from './components/button.js';
import { createCode } from './components/code.js';
import { createHeading } from './components/heading.js';
import { createLinkFallback } from './components/link-fallback.js';
import { createLogo } from './components/logo.js';
import { createText } from './components/text.js';
import { createCard } from './layouts/card.js';
import { createFooter } from './layouts/footer.js';
import { createLayout } from './layouts/layout.js';
import { createPreheader } from './layouts/preheader.js';
import { emailTheme } from './theme.js';
import type { EmailThemeOverrides } from './theme.js';

/**
 * The parts of a letter in a project's colours and fonts, called once for a project.
 *
 * The theme is an argument, not a React context: a letter is rendered wherever a server sends
 * mail from, and React's server components have no context. No state is shared, so letters in
 * different themes are rendered side by side.
 */
export function createEmailComponents(overrides?: EmailThemeOverrides) {
  const theme = emailTheme(overrides);

  return {
    Button: createButton(theme),
    Card: createCard(theme),
    Code: createCode(theme),
    Footer: createFooter(theme),
    Heading: createHeading(theme),
    Layout: createLayout(theme),
    LinkFallback: createLinkFallback(theme),
    Logo: createLogo(theme),
    Preheader: createPreheader(),
    Text: createText(theme),
  };
}
