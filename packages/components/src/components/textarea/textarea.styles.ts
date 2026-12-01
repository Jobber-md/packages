import { control } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/** A text input of several lines: the same frame, as tall as its text, at least two lines. */
export const textareaStyles = tv({
  base: [control, 'h-auto min-h-16 resize-y py-2'],
});
