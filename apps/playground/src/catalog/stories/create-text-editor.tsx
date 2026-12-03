import { boolean } from '../controls';
import { CreateTextEditorDemo } from '../demos/create-text-editor-demo';
import { defineStory } from '../story';

const controls = { callout: boolean(true) };

export const createTextEditorStory = defineStory({
  slug: 'create-text-editor',
  name: 'createTextEditor',
  category: 'inputs',
  about:
    'An editor of the app’s own choice of features, with one of its own: a callout, in the editor, the reader and the check (@jobber-space/editor)',
  module: '@jobber-space/editor',
  imports: 'createTextEditor',
  controls,
  render: (values) => <CreateTextEditorDemo {...values} />,
  code: (values) =>
    values.callout
      ? 'createTextEditor({ schema: script, features: [headings(), quotes(), tables(), media(), callout] })'
      : 'createTextEditor({ schema: plainScript, features: [headings(), quotes(), tables(), media()] })',
});
