'use client';

import { useEffect } from 'react';

import { colorScheme } from './theme.core.js';

/**
 * What a CSS custom property's colour is on this page now, as `#rrggbb`. A probe reads it
 * through `color`, so a formula (--surface-page-brand: `oklab(from color-mix(…))`) comes back
 * computed, and a 1×1 canvas turns any CSS colour into sRGB channels: ui-sdk's Drawer dims
 * the bar with the backdrop (`themeColor`) only from an `rgb()` it can parse.
 */
function resolvedColor(property: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${property})`;
  probe.hidden = true;
  document.body.append(probe);

  const color = getComputedStyle(probe).color;
  probe.remove();

  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;

  const context = canvas.getContext('2d', { willReadFrequently: true });

  if (!context) {
    return null;
  }

  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);

  const channels = Array.from(context.getImageData(0, 0, 1, 1).data.subarray(0, 3));

  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

function writeThemeColor(property: string) {
  const color = resolvedColor(property);

  if (!color) {
    return;
  }

  // Both of the layout's tags (one per system scheme) take the colour of the theme shown.
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = color;
  }
}

/**
 * Keeps the browser's bar in the colour of `property` (a custom property's name, such as
 * `--surface-page-brand`) as the page shows it (theme-color.ts says why the layout's own
 * values aren't enough): at hydration; whenever <Preferences> writes the theme on <html>
 * (`data-color-scheme`, the attribute the colours follow, so the colour read is the new one);
 * when the system's scheme changes under `system`; and once the document has loaded, since
 * the company's colour (OrganizationTheme) may stream in after the shell. Renders nothing.
 */
export function ThemeColorSync({ property }: { property: string }) {
  useEffect(() => {
    const update = () => writeThemeColor(property);

    update();

    const scheme = new MutationObserver(update);
    scheme.observe(document.documentElement, { attributeFilter: [colorScheme.attribute] });

    const system = matchMedia('(prefers-color-scheme: dark)');
    system.addEventListener('change', update);
    window.addEventListener('load', update);

    return () => {
      scheme.disconnect();
      system.removeEventListener('change', update);
      window.removeEventListener('load', update);
    };
  }, [property]);

  return null;
}
