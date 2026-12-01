import { PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  DisabledReason,
  DisabledReasonContent,
  DisabledReasonLabel,
  DisabledReasonText,
  DisabledReasonTrigger,
} from '@jobber-space/components/disabled-reason';
import { IconButton } from '@jobber-space/components/icon-button';
import {
  RowMenu,
  RowMenuContent,
  RowMenuItem,
  RowMenuSeparator,
  RowMenuTrigger,
} from '@jobber-space/components/row-menu';

import { boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  on: options(['button', 'icon button', 'menu item']),
  disabled: boolean(true),
  reason: text('5 people have this role. Give them another one first.'),
};

export const disabledReasonStory = defineStory({
  slug: 'disabled-reason',
  name: 'DisabledReason',
  category: 'actions',
  about:
    'An action that can’t run now and says why: a tooltip on a button, a second line in a menu',
  module: '@jobber-space/components/disabled-reason',
  imports:
    'DisabledReason, DisabledReasonContent, DisabledReasonLabel, DisabledReasonText, DisabledReasonTrigger',
  controls,
  matrix: ['on'],
  render: ({ on, disabled, reason }) => {
    if (on === 'menu item') {
      return (
        <RowMenu>
          <RowMenuTrigger aria-label="Actions for Trainer" variant="outline" size="md" />
          <RowMenuContent align="start">
            <RowMenuItem>
              <PencilIcon aria-hidden />
              Edit
            </RowMenuItem>
            <RowMenuSeparator />
            <DisabledReason disabled={disabled}>
              <RowMenuItem tone="danger">
                <Trash2Icon aria-hidden />
                Delete
                <DisabledReasonText>{reason}</DisabledReasonText>
              </RowMenuItem>
            </DisabledReason>
          </RowMenuContent>
        </RowMenu>
      );
    }

    if (on === 'icon button') {
      return (
        <DisabledReason disabled={disabled}>
          <DisabledReasonTrigger
            render={<IconButton aria-label="Delete the role" />}
            className="text-danger"
          >
            <Trash2Icon aria-hidden />
          </DisabledReasonTrigger>
          <DisabledReasonContent>{reason}</DisabledReasonContent>
          <DisabledReasonLabel>Delete the role</DisabledReasonLabel>
        </DisabledReason>
      );
    }

    return (
      <DisabledReason disabled={disabled}>
        <DisabledReasonTrigger render={<Button tone="danger" variant="outline" />}>
          <Trash2Icon aria-hidden />
          Delete
        </DisabledReasonTrigger>
        <DisabledReasonContent>{reason}</DisabledReasonContent>
      </DisabledReason>
    );
  },
  code: (values) => {
    const root = `<DisabledReason disabled={${values.disabled}}>`;

    if (values.on === 'menu item') {
      return `${root}\n  <RowMenuItem tone="danger" onClick={remove}>\n    <Trash2Icon aria-hidden />\n    Delete\n    <DisabledReasonText>${values.reason}</DisabledReasonText>\n  </RowMenuItem>\n</DisabledReason>`;
    }

    if (values.on === 'icon button') {
      return `${root}\n  <DisabledReasonTrigger render={<IconButton aria-label="Delete the role" />} onClick={remove}>\n    <Trash2Icon aria-hidden />\n  </DisabledReasonTrigger>\n  <DisabledReasonContent>${values.reason}</DisabledReasonContent>\n  <DisabledReasonLabel>Delete the role</DisabledReasonLabel>\n</DisabledReason>`;
    }

    return `${root}\n  <DisabledReasonTrigger render={<Button tone="danger" variant="outline" />} onClick={remove}>\n    <Trash2Icon aria-hidden />\n    Delete\n  </DisabledReasonTrigger>\n  <DisabledReasonContent>${values.reason}</DisabledReasonContent>\n</DisabledReason>`;
  },
});
