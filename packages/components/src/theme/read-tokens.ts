import { colorTokens } from './color-tokens.js';
import type { ColorToken } from './color-tokens.js';

/**
 * The colours the browser computed for the theme's tokens on an element (the page's <html>, a
 * `data-color-scheme` preview), so a settings screen shows and measures what the CSS formulas gave
 * without repeating them: each as the browser writes a computed colour (`rgb(…)`,
 * `color(srgb …)`, `oklab(…)`), which `contrast` and `parseTheme` read. In the browser only; a
 * token the element doesn't have is left out.
 *
 * ```ts
 * const colors = readTokens(preview);
 * contrast(colors['text-on-primary'], colors['bg-primary']);
 * ```
 */
export function readTokens(
  element: Element,
  tokens: readonly ColorToken[] = colorTokens.map((info) => info.name),
): Partial<Record<ColorToken, string>> {
  const view = element.ownerDocument.defaultView;

  if (!view) {
    return {};
  }

  /*
   * A custom property computes to its text, a formula and not a colour, so each is read
   * through a hidden probe's `color`, which the browser resolves to one. The probe inherits the
   * element's `color-scheme`, so a `light-dark()` resolves to the element's scheme: a dark
   * preview on a light page reads its dark side.
   */
  const probe = element.ownerDocument.createElement('span');
  probe.hidden = true;
  probe.setAttribute('aria-hidden', 'true');
  element.append(probe);

  const own = view.getComputedStyle(element);
  const probed = view.getComputedStyle(probe);
  const colors: Partial<Record<ColorToken, string>> = {};

  try {
    for (const token of tokens) {
      if (own.getPropertyValue(`--${token}`).trim() === '') {
        continue;
      }

      probe.style.color = `var(--${token})`;
      colors[token] = probed.color;
    }
  } finally {
    probe.remove();
  }

  return colors;
}
