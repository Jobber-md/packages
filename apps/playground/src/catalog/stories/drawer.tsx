import { Button } from '@jobber-space/components/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@jobber-space/components/drawer';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['bottom', 'right', 'left', 'top']),
  body: options(['short', 'long list']),
  description: boolean(true),
  closeButton: boolean(true),
  title: text('Calls on 12 November'),
};

const calls = Array.from({ length: 40 }, (_, index) => `Call ${index + 1}`);

export const drawerStory = defineStory({
  slug: 'drawer',
  name: 'Drawer',
  category: 'overlays',
  about: 'A sheet from an edge of the screen: it follows the finger and closes on a swipe',
  module: '@jobber-space/components/drawer',
  imports:
    'Drawer, DrawerBody, DrawerClose, DrawerCloseButton, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger',
  controls,
  render: ({ side, body, description, closeButton, title }) => (
    <Drawer side={side}>
      <DrawerTrigger render={<Button variant="outline" tone="neutral" />}>
        Open the drawer
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          {description && <DrawerDescription>{calls.length} calls to review.</DrawerDescription>}
        </DrawerHeader>
        {body === 'long list' ? (
          <DrawerBody>
            <ul className="flex flex-col">
              {calls.map((call) => (
                <li
                  key={call}
                  className="flex flex-col border-t border-neutral py-2.5 first:border-t-0"
                >
                  <span className="text-md text-neutral">{call}</span>
                  <span className="text-sm text-neutral-muted">Order intake · 3 min</span>
                </li>
              ))}
            </ul>
          </DrawerBody>
        ) : (
          <p className="text-md text-neutral">
            Three calls scored below 70%: listen to them before Friday’s session.
          </p>
        )}
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" tone="neutral" />}>Close</DrawerClose>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
        {closeButton && <DrawerCloseButton />}
      </DrawerContent>
    </Drawer>
  ),
  code: (values) =>
    `<Drawer${attributes(controls, values, ['side'])}>\n  <DrawerTrigger render={<Button variant="outline" tone="neutral" />}>Open the drawer</DrawerTrigger>\n  <DrawerContent>\n    <DrawerHeader>\n      <DrawerTitle>${values.title}</DrawerTitle>${values.description ? '\n      <DrawerDescription>40 calls to review.</DrawerDescription>' : ''}\n    </DrawerHeader>\n    ${values.body === 'long list' ? '<DrawerBody>…</DrawerBody>' : '<p>…</p>'}\n    <DrawerFooter>\n      <DrawerClose render={<Button variant="outline" tone="neutral" />}>Close</DrawerClose>\n      <DrawerClose render={<Button />}>Done</DrawerClose>\n    </DrawerFooter>${values.closeButton ? '\n    <DrawerCloseButton />' : ''}\n  </DrawerContent>\n</Drawer>`,
});
