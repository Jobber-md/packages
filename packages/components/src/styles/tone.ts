/** The kit's tones, in the order the playground offers them. */
export const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

/** What a part means, and so its colours (each component's CSS, from the roles): one of the kit's six. */
export type Tone = (typeof tones)[number];
