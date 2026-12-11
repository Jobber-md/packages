/*
 * Writes src/styles/themes/default.css: generateColors() for the kit's own seeds, every colour one
 * `light-dark(light, dark)`. Run after a build (`pnpm --filter @jobber-space/components
 * default-theme`); test/theme.test.mjs holds the file and the generator the same.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { generateColors } from '../dist/theme/index.js';

const titles = {
  surface: 'Surfaces',
  text: 'Text',
  fill: 'Fills',
  tint: 'Tints',
  border: 'Borders',
  focus: 'Focus',
  accent: 'Accents',
  chart: 'Charts',
  brand: 'The brand panel',
};

/** The stylesheet, as the kit ships it. */
export function defaultThemeCss() {
  const colors = generateColors();
  const sections = Object.entries(titles).map(([group, title]) => {
    const lines = Object.entries(colors[group]).map(([name, { light, dark }]) =>
      light === dark ? `    --${name}: ${light};` : `    --${name}: light-dark(${light}, ${dark});`,
    );

    return [`    /* ${title} */`, ...lines].join('\n');
  });

  return `/*
 * The default colours: generateColors() for the kit's own seeds (src/theme/generate-colors.ts,
 * where each is explained), written by scripts/default-theme.mjs. Not edited by hand: change the
 * generator and run the script again; a test holds the two the same.
 *
 * Light and dark in one value, light-dark(light, dark): the scheme is \`color-scheme\` (tokens.css,
 * "The scheme"), so the browser picks a side where the colour is used. Declared on every
 * [data-color-scheme] scope as well as :root: a build that rewrites light-dark() for older browsers
 * (Lightning CSS, under Next or Vite) turns it into variables that resolve where the token is
 * declared, so a scope dark on a light page declares it again. In Tailwind's \`theme\` layer, as
 * tokens.css's roles: an app's own values outside layers (\`themeToCss\`) win.
 */
@layer theme {
  :root,
  [data-color-scheme] {
${sections.join('\n\n')}
  }
}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../src/styles/themes/default.css', import.meta.url), defaultThemeCss());
}
