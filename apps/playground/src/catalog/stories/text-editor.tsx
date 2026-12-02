import { attributes, boolean, options } from '../controls';
import { TextEditorDemo } from '../demos/text-editor-demo';
import { defineStory } from '../story';

const controls = {
  headings: boolean(true),
  quotes: boolean(true),
  tables: boolean(true),
  media: boolean(true),
  size: options(['md', 'sm']),
  invalid: boolean(),
  reader: boolean(true),
};

export const textEditorStory = defineStory({
  slug: 'text-editor',
  name: 'TextEditor',
  category: 'inputs',
  about:
    'A rich text editor on Tiptap, with links, tables and uploads, and TextView, its reader (@jobber-space/editor)',
  module: '@jobber-space/editor',
  imports: 'TextEditor',
  controls,
  render: (values) => <TextEditorDemo {...values} />,
  code: (values) => {
    const off = (['headings', 'quotes', 'tables', 'media'] as const).filter((key) => !values[key]);
    const features = off.length
      ? ` features={{ ${off.map((key) => `${key}: false`).join(', ')} }}`
      : '';

    return `<TextEditor defaultValue={stored} onChange={setDoc}${features}${values.media ? ' media={media}' : ''}${attributes(controls, values, ['size', 'invalid'])} />`;
  },
});
