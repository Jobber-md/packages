import { boolean, options } from '../controls';
import { SortableDemo } from '../demos/sortable-demo';
import { defineStory } from '../story';

const controls = {
  mode: options(['groups', 'list']),
  disabled: boolean(),
};

export const sortableStory = defineStory({
  slug: 'sortable',
  name: 'Sortable',
  category: 'layout',
  about: 'Items put in order and moved between groups, by dragging or with the keys',
  module: '@jobber-space/components/sortable',
  imports:
    'Sortable, SortableGroup, SortableHandle, SortableItem, SortableList, type SortableValue',
  controls,
  render: ({ mode, disabled }) => <SortableDemo mode={mode} disabled={disabled} />,
  code: (values) =>
    values.mode === 'list'
      ? `<SortableList value={steps} onValueChange={setSteps}${values.disabled ? ' disabled' : ''} label={(key) => titles[key]} render={<ol />}>\n  {(keys) =>\n    keys.map((key) => (\n      <SortableItem key={key} value={key} render={<li />}>\n        <SortableHandle value={key} aria-label={\`Move: \${titles[key]}\`} />\n        {titles[key]}\n      </SortableItem>\n    ))\n  }\n</SortableList>`
      : `const [draft, setDraft] = useState<SortableValue | null>(null);\n\n<Sortable value={days} onValueChange={setDays} onDraftChange={setDraft}${values.disabled ? ' disabled' : ''} label={(key) => titles[key]} groupLabel={(day) => names[day]}>\n  {Object.entries(draft ?? days).map(([day, keys]) => (\n    <SortableGroup key={day} value={day}>\n      {keys.map((key) => (\n        <SortableItem key={key} value={key} render={<li />}>\n          <SortableHandle value={key} aria-label={\`Move: \${titles[key]}\`} />\n          {titles[key]}\n        </SortableItem>\n      ))}\n    </SortableGroup>\n  ))}\n</Sortable>`,
});
