import { stories } from '#/catalog/catalog';

/*
 * The catalog as data, a story's slug and its controls, for `scripts/visual.mjs`, which
 * opens every story in each of its controls' values. No render functions: they aren't data.
 */
export function GET() {
  return Response.json(stories.map(({ slug, controls }) => ({ slug, controls })));
}
