import { InfoIcon, TriangleAlertIcon } from 'lucide-react';

import {
  createTextView,
  defineViewFeature,
  headings,
  media,
  quotes,
  tables,
} from '@jobber-space/editor/static';
import type { NodeViewProps } from '@jobber-space/editor/static';

import { callout, script } from './callout';

function Callout({ node, children }: NodeViewProps) {
  const warning = node.attrs['tone'] === 'warning';
  const Icon = warning ? TriangleAlertIcon : InfoIcon;

  return (
    <aside data-callout={warning ? 'warning' : 'note'} className="flex gap-3">
      <Icon className="mt-1 size-icon-md shrink-0" aria-hidden />
      <div>{children}</div>
    </aside>
  );
}

const calloutView = defineViewFeature(callout, { nodes: () => ({ callout: Callout }) });

export const ScriptView = createTextView({
  schema: script,
  features: [headings(), quotes(), tables(), media(), calloutView],
});
