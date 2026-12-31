/*
 * The axes of an invented app, in the place of the kit's empty list, as an app's bundler puts its own
 * there (`withVariants`): the kit names none, and a part takes no look without them. Loaded before the
 * tests (`--import`), since a part reads the list as it is loaded. A test with lists of its own puts them
 * over these by a hook of its own.
 */
import { registerHooks } from 'node:module';

const lists = { variant: [], tone: [], size: [], layout: [] };

registerHooks({
  resolve: (specifier, context, next) =>
    specifier === '@jobber-space/components/app-variants'
      ? {
          url: `data:text/javascript,export const variants = ${encodeURIComponent(JSON.stringify(lists))}`,
          shortCircuit: true,
        }
      : next(specifier, context),
});
