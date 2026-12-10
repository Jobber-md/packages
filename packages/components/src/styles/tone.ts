/**
 * What a part means, and so its colours (tokens/tones.css): one of the kit's six, or an app's
 * own, which one rule in its CSS defines, `[data-tone='brand'] { --tone-seed: #e11d48; }`. The
 * type stays open for that and the editor still suggests the six. A tone no rule defines, a typo,
 * is grey: it looks neutral, not broken.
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
