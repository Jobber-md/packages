/**
 * What a part means, and so its colours (tokens/tones.css): one of the kit's six, or an app's
 * own, a colour in its theme (`tones: { brand: '#e11d48' }`, which `themeToCss` writes as a
 * `[data-tone='brand']` rule). The type stays open for that and the editor still suggests the six.
 * A tone no rule defines, a typo, is neutral: it looks grey, not broken.
 */
export type Tone =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | (string & {});

/** The kit's tones, in the order the playground offers them. */
export const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;
