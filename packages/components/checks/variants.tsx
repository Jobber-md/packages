/*
 * What an app's list of variants does to the types: the names in it are the only ones, on every part. The
 * app here is an invented one, a library's, whose names are none of the playground's.
 */
import { Alert } from '@jobber-space/components/alert';
import { AlertDialogAction } from '@jobber-space/components/alert-dialog';
import { AudioPlayer } from '@jobber-space/components/audio-player';
import { Badge, BadgeSkeleton } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { DatePicker } from '@jobber-space/components/date-picker';
import { DiagramSurface } from '@jobber-space/components/diagram';
import { DialogContent } from '@jobber-space/components/dialog';
import { Field } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { InputGroup } from '@jobber-space/components/input-group';
import { MenuItem } from '@jobber-space/components/menu';
import { Meter } from '@jobber-space/components/meter';
import { withVariants } from '@jobber-space/components/next';
import { ProgressRing } from '@jobber-space/components/progress-ring';
import { Table, TableCell, TableHead } from '@jobber-space/components/table';
import { Tabs } from '@jobber-space/components/tabs';
import { TextLink } from '@jobber-space/components/text-link';
import { ToggleGroup } from '@jobber-space/components/toggle-group';
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

export const variants = {
  // None for every part: each that has the red one says so.
  tone: [],
  // A list for every part, by a name of this app's: how worn the paper is.
  wear: ['creased'],
  // `rule` is the line at the slip's edge, of this part alone.
  alert: { tone: ['alarm'], rule: ['double'] },
  'alert-dialog-action': { tone: ['alarm'] },
  'audio-player': { variant: ['strip'] },
  badge: { tone: ['alarm'], wear: ['torn'], corner: ['cut'] },
  button: { variant: ['underlined'], tone: ['alarm'] },
  'date-picker-group': { corner: ['cut'] },
  'diagram-surface': { background: ['ruled'] },
  'dialog-content': { size: ['folio'] },
  field: { layout: ['ledger'] },
  input: { size: ['headline'] },
  'input-group': { variant: ['ledger'] },
  'progress-ring': { size: ['seal'] },
  'table-cell': { variant: ['number'] },
  'table-head': { variant: ['number'] },
  tabs: { variant: ['notes'] },
  'text-link': { variant: ['dotted'] },
  'toggle-group': { variant: ['stamps'] },
} as const satisfies VariantLists;

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}

export const own = (
  <>
    <Button variant="underlined" tone="alarm" />
    <ToggleGroup variant="stamps" />
    <Badge tone="alarm" />
    <ProgressRing size="seal" value={1} />
    <DialogContent size="folio" />
    <AlertDialogAction tone="alarm" />
    <TableHead variant="number" />
    <TableCell variant="number" />
    <AudioPlayer src="" variant="strip" />
    <Tabs variant="notes" />
    <TextLink variant="dotted" />
    <Field layout="ledger" />
    <Input size="headline" />
    <InputGroup variant="ledger" />
    <Alert tone="alarm" rule="double" />
    <Table wear="creased" />
    <Badge wear="torn" corner="cut" />
    <BadgeSkeleton tone="alarm" corner="cut" />
    <DatePicker corner="cut" wear="creased" />
    <DiagramSurface background="ruled" />
    <MenuItem destructive />
  </>
);

export const others = (
  <>
    {/* @ts-expect-error a variant this app has no look for */}
    <Button variant="solid" />
    {/* @ts-expect-error a tone this app has not */}
    <Button tone="primary" />
    {/* @ts-expect-error a variant this app has not */}
    <ToggleGroup variant="separate" />
    {/* @ts-expect-error a tone this app has not, on a mark too */}
    <Badge tone="danger" />
    {/* @ts-expect-error a size this app has not */}
    <ProgressRing size="lg" value={1} />
    {/* @ts-expect-error a size this app has not, on a popup */}
    <DialogContent size="xl" />
    {/* @ts-expect-error a tone this app has not, on an answer */}
    <AlertDialogAction tone="danger" />
    {/* @ts-expect-error a tone of this app's, on a part it has no rule for */}
    <Meter tone="alarm" value={1} aria-label="Pages read" />
    {/* @ts-expect-error an axis this app names no value for */}
    <Button size="sm" />
    {/* @ts-expect-error a part this app names nothing for */}
    <Table layout="cards" />
    {/* @ts-expect-error a cell this app has not */}
    <TableCell variant="meta" />
    {/* @ts-expect-error a variant this app has not */}
    <AudioPlayer src="" variant="bare" />
    {/* @ts-expect-error a variant this app has not */}
    <Tabs variant="line" />
    {/* @ts-expect-error a variant this app has not */}
    <TextLink variant="hover" />
    {/* @ts-expect-error a layout this app has not */}
    <Field layout="horizontal" />
    {/* @ts-expect-error a size this app has not */}
    <Input size="lg" />
    {/* @ts-expect-error a variant this app has not */}
    <InputGroup variant="brand" />
    {/* @ts-expect-error a value this app's own axis has not */}
    <Alert rule="single" />
    {/* @ts-expect-error an axis nobody named */}
    <Alert ruled="double" />
    {/* @ts-expect-error an axis this app named for another part */}
    <Badge rule="double" />
    {/* @ts-expect-error a name the kit knows no more than any other, and this app gave this part none of */}
    <Alert size="lg" />
    {/* @ts-expect-error a value for every part, on one that has a list of its own by that name */}
    <Badge wear="creased" />
    {/* @ts-expect-error a value of another part's, on one that has the list for every part */}
    <Table wear="torn" />
    {/* @ts-expect-error a skeleton takes its part's names alone */}
    <BadgeSkeleton rule="double" />
    {/* @ts-expect-error an item takes no look: it is `destructive` */}
    <MenuItem tone="alarm" />
  </>
);

type Loose = VariantValues<{ button: { variant: string[] } }>;

// @ts-expect-error a list without `as const` names no value, where `string` would let a typo in
export const loose: Loose['button']['variant'] = 'underlined';

/** Next's own options stay beside it, in a config written in the call too. */
export const config = withVariants({ turbopack: { root: '/app' } }, './src/variants.ts');
