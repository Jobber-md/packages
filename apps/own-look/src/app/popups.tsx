'use client';

import Image from 'next/image';
import { useState } from 'react';

import { ActionBar, ActionBarClear, ActionBarLabel } from '@jobber-space/components/action-bar';
import {
  Alert,
  AlertActions,
  AlertBody,
  AlertClose,
  AlertTitle,
} from '@jobber-space/components/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@jobber-space/components/alert-dialog';
import { AudioPlayer } from '@jobber-space/components/audio-player';
import { Button } from '@jobber-space/components/button';
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerSwatch,
} from '@jobber-space/components/color-picker';
import { CopyButton } from '@jobber-space/components/copy-button';
import {
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@jobber-space/components/dialog';
import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';
import {
  Menu,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from '@jobber-space/components/menu';
import {
  Popover,
  PopoverArrow,
  PopoverCloseButton,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@jobber-space/components/popover';
import { toast, Toaster } from '@jobber-space/components/toast';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from '@jobber-space/components/tooltip';
import {
  Tour,
  TourActions,
  TourBack,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourProgress,
  TourSkip,
  TourSpotlight,
  TourTitle,
  useTour,
} from '@jobber-space/components/tour';

const steps = [
  {
    id: 'shelves',
    title: 'The desk',
    text: 'Everything is asked for here.',
    target: '[data-tour="desk"]',
  },
  { id: 'end', title: 'That is all', text: 'Mind the step on your way out.', target: null },
];

/** A drawing for the viewer, so the page needs no file. */
const plate = (letter: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fffaf0"/><text x="200" y="215" font-family="serif" font-size="200" text-anchor="middle" fill="#1d2a44">${letter}</text></svg>`,
  )}`;

const plates = ['A', 'B'].map((letter) => ({
  src: plate(letter),
  alt: `Plate ${letter}`,
  width: 400,
  height: 300,
  caption: `Plate ${letter}, ink on paper`,
}));

const wait = async () =>
  new Promise<boolean>((resolve) => {
    setTimeout(() => resolve(true), 1500);
  });

/** The popups and the buttons the parts draw themselves: each by its own slot. */
export function Popups() {
  const [chosen, setChosen] = useState(0);
  const [pinned, setPinned] = useState(true);
  const tour = useTour(steps, { onClose: () => undefined });

  return (
    <>
      <h2>At the desk</h2>

      {pinned && (
        <Alert>
          <AlertBody>
            <AlertTitle>The desk closes at six</AlertTitle>
          </AlertBody>
          <AlertActions>
            <AlertClose
              aria-label="Take the slip down"
              onClick={async () => {
                await wait();
                setPinned(false);
              }}
            />
          </AlertActions>
        </Alert>
      )}

      <div className="actions" data-tour="desk">
        <Dialog>
          <DialogTrigger render={<Button />}>Ask for a book</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ask for a book</DialogTitle>
              <DialogDescription>We bring it to your table.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              {Array.from({ length: 30 }, (_, index) => (
                <p key={index}>Shelf {index + 1}</p>
              ))}
            </DialogBody>
            <DialogFooter>
              <Button>Ask</Button>
            </DialogFooter>
            <DialogCloseButton />
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger render={<Button variant="underlined" />}>Folio</DialogTrigger>
          <DialogContent size="folio">
            <DialogTitle>A folio, a wide sheet</DialogTitle>
            <DialogCloseButton>shut</DialogCloseButton>
          </DialogContent>
        </Dialog>

        <AlertDialog>
          <AlertDialogTrigger render={<Button tone="alarm" />}>Tear up the card</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Tear up the card?</AlertDialogTitle>
              <AlertDialogDescription>There is no other copy.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction tone="alarm" action={wait}>
                Tear it up
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Menu>
          <MenuTrigger render={<Button />}>Sort</MenuTrigger>
          <MenuContent align="start">
            <MenuItem>By author</MenuItem>
            <MenuCheckboxItem defaultChecked>
              <MenuCheckboxItemIndicator />
              Only what is in
            </MenuCheckboxItem>
            <MenuSubmenu>
              <MenuSubmenuTrigger>By shelf</MenuSubmenuTrigger>
              <MenuSubmenuContent>
                <MenuItem>Shelf A</MenuItem>
              </MenuSubmenuContent>
            </MenuSubmenu>
            <MenuSeparator />
            <MenuItem tone="danger">Clear</MenuItem>
          </MenuContent>
        </Menu>

        <Popover>
          <PopoverTrigger render={<Button />}>House rule</PopoverTrigger>
          <PopoverContent>
            <PopoverArrow />
            <PopoverHeader>
              <PopoverTitle>Quiet, please</PopoverTitle>
              <PopoverDescription>Whispering is fine.</PopoverDescription>
            </PopoverHeader>
            <PopoverCloseButton />
          </PopoverContent>
        </Popover>

        <Tooltip>
          <TooltipTrigger render={<Button variant="underlined" />}>Lamp</TooltipTrigger>
          <TooltipContent>
            <TooltipArrow />
            One to a table
          </TooltipContent>
        </Tooltip>

        <Button onClick={() => toast.success('Card stamped', { description: 'Due on 21 May' })}>
          Stamp
        </Button>
        <Button onClick={() => setChosen(3)}>Choose three</Button>
        <Button onClick={tour.start}>Show me round</Button>
      </div>

      <p>
        F 27 / BAK / 2 <CopyButton text="F 27 / BAK / 2" aria-label="Copy the shelf mark" />{' '}
        <CopyButton variant="word" text="F 27 / BAK / 2" aria-label="Copy the shelf mark again">
          {({ copied }) => (copied ? 'copied' : 'copy')}
        </CopyButton>
      </p>

      <AudioPlayer src="/reading.mp3" aria-label="A reading" waveform={[0.2, 0.6, 0.9, 0.4, 0.7]} />
      <AudioPlayer
        src="/note.mp3"
        aria-label="A note"
        size="compact"
        variant="strip"
        waveform={[0.5, 0.8, 0.3]}
      />

      <ImageViewer images={plates}>
        <div className="actions">
          {plates.map((image, index) => (
            <ImageViewerTrigger key={image.alt} index={index}>
              <Image src={image.src} alt={image.alt} width={120} height={90} unoptimized />
            </ImageViewerTrigger>
          ))}
        </div>
      </ImageViewer>

      <ColorPicker defaultValue="#b3261e" aria-label="Ink">
        <ColorPickerArea>
          <ColorPickerAreaThumb />
        </ColorPickerArea>
        <ColorPickerSwatch />
        <ColorPickerEyeDropper />
      </ColorPicker>

      <ActionBar
        aria-label={`${chosen} chosen`}
        open={chosen > 0}
        onOpenChange={(open) => {
          if (!open) {
            setChosen(0);
          }
        }}
      >
        <ActionBarLabel>{chosen} chosen</ActionBarLabel>
        <Button>Borrow</Button>
        <ActionBarClear aria-label="Put them back" />
      </ActionBar>

      <Tour {...tour.props}>
        <TourSpotlight />
        <TourContent side="bottom" aria-label="Round the room">
          <TourHeader>
            <TourProgress>
              {tour.index + 1} / {tour.count}
            </TourProgress>
            <TourTitle>{tour.step?.title}</TourTitle>
            <TourDescription>{tour.step?.text}</TourDescription>
          </TourHeader>
          <TourFooter>
            <TourSkip>Leave</TourSkip>
            <TourActions>
              <TourBack />
              <TourNext>{tour.last ? 'Done' : 'Next'}</TourNext>
            </TourActions>
          </TourFooter>
        </TourContent>
      </Tour>

      <Toaster />
    </>
  );
}
