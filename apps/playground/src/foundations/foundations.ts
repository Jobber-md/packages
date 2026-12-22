/*
 * What isn't one component, a page each under `app/<slug>/page.tsx`: the theme's type,
 * colour roles, roundness and density, and the components' own variables. Every component has its
 * own page instead (src/catalog/).
 */
export const foundations = [
  {
    slug: 'theme',
    title: 'Theme and colours',
    about: 'Type, colour roles, roundness and density',
  },
  {
    slug: 'component-tokens',
    title: 'Component tokens',
    about: 'One component changed from outside, a tone and sizes of an app’s own',
  },
] as const;

export type Foundation = (typeof foundations)[number];

export type FoundationSlug = Foundation['slug'];

export function foundation(slug: FoundationSlug): Foundation {
  // The slugs are the list's own, so the find always finds.
  return foundations.find((entry) => entry.slug === slug) as Foundation;
}

/** The page's title, under the layout's template: "Theme and colours · Playground". */
export function foundationMetadata(slug: FoundationSlug) {
  return {
    title: foundation(slug).title,
  };
}
