'use client';

import { useState } from 'react';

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
import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

const loans = [
  { shelf: 'A 12', title: 'Field notes on rivers', due: '14 May' },
  { shelf: 'C 03', title: 'A short history of glue', due: '16 May' },
  { shelf: 'F 27', title: 'The night bakery', due: '21 May' },
];

const history = Array.from({ length: 24 }, (_, index) => ({
  id: index + 1,
  text: `Lent for ${String(7 + (index % 3) * 7)} days, returned on time`,
}));

const wait = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 1500);
  });

/** The buttons, the choices and the drawer, each state a click away, on invented data. */
export function ReadingRoom() {
  const [view, setView] = useState('due');

  return (
    <>
      <h1>Reading room</h1>

      <ToggleGroup
        aria-label="Loans to show"
        value={[view]}
        onValueChange={([next]) => setView(next ?? view)}
      >
        <Toggle value="due">Due</Toggle>
        <Toggle value="late">Late</Toggle>
        <Toggle value="returned">Returned</Toggle>
      </ToggleGroup>

      <ul>
        {loans.map((loan) => (
          <li key={loan.shelf}>
            <span>{loan.shelf}</span>
            <strong>{loan.title}</strong>
            <span>{loan.due}</span>
          </li>
        ))}
      </ul>

      <ToggleGroup variant="stamps" multiple aria-label="Marks" defaultValue={['fragile']}>
        <Toggle value="fragile">Fragile</Toggle>
        <Toggle value="reserved">Reserved</Toggle>
        <Toggle value="large">Large print</Toggle>
      </ToggleGroup>

      <div className="actions">
        <Button onClick={wait}>Extend all</Button>
        <Button tone="alarm">Report a loss</Button>
        <Button disabled>Reserve</Button>
        <Drawer side="right">
          <DrawerTrigger render={<Button variant="underlined" />}>Open the card</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Field notes on rivers</DrawerTitle>
              <DrawerDescription>Shelf A 12, lent 24 times.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <ol>
                {history.map((entry) => (
                  <li key={entry.id}>{entry.text}</li>
                ))}
              </ol>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Done</DrawerClose>
            </DrawerFooter>
            <DrawerCloseButton />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
