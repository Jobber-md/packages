import { boolean } from '../controls';
import { SortableDemo } from '../demos/sortable-demo';
import { defineStory } from '../story';

const controls = {
  disabled: boolean(),
};

export const sortableStory = defineStory({
  slug: 'sortable',
  name: 'Sortable',
  category: 'layout',
  about: 'Items put in order and moved between groups, by dragging or with the keys',
  module: '@jobber-space/components/sortable',
  imports: 'Sortable, SortableGroup, SortableHandle, SortableItem, type SortableValue',
  controls,
  render: ({ disabled }) => <SortableDemo disabled={disabled} />,
  code: (values) =>
    `const [draft, setDraft] = useState<SortableValue | null>(null);\n\n<Sortable value={days} onValueChange={setDays} onDraftChange={setDraft}${values.disabled ? ' disabled' : ''} label={(key) => titles[key]} groupLabel={(day) => names[day]}>\n  {Object.entries(draft ?? days).map(([day, keys]) => (\n    <SortableGroup key={day} value={day}>\n      {keys.map((key) => (\n        <SortableItem key={key} value={key} render={<li />}>\n          <SortableHandle value={key} aria-label={\`Move: \${titles[key]}\`} aria-describedby="hint">\n            <GripVerticalIcon aria-hidden />\n          </SortableHandle>\n          {titles[key]}\n        </SortableItem>\n      ))}\n    </SortableGroup>\n  ))}\n</Sortable>`,
});
