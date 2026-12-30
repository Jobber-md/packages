/* Read by `pnpm typecheck` alone: the app's variants are the only ones. */
import { AlertDialogAction } from '@jobber-space/components/alert-dialog';
import { AudioPlayer } from '@jobber-space/components/audio-player';
import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { DialogContent } from '@jobber-space/components/dialog';
import { Field } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { InputGroup } from '@jobber-space/components/input-group';
import { Meter } from '@jobber-space/components/meter';
import { ProgressRing } from '@jobber-space/components/progress-ring';
import { Table, TableCell, TableHead } from '@jobber-space/components/table';
import { Tabs } from '@jobber-space/components/tabs';
import { TextLink } from '@jobber-space/components/text-link';
import { ToggleGroup } from '@jobber-space/components/toggle-group';
import type { VariantValues } from '@jobber-space/components/variants';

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
  </>
);

export const themes = (
  <>
    {/* @ts-expect-error a variant of the kit's theme, which this app has no look for */}
    <Button variant="solid" />
    {/* @ts-expect-error a tone of the kit's theme */}
    <Button tone="primary" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <ToggleGroup variant="separate" />
    {/* @ts-expect-error a tone of the kit's theme, on a mark too */}
    <Badge tone="danger" />
    {/* @ts-expect-error a size of the kit's theme */}
    <ProgressRing size="lg" value={1} />
    {/* @ts-expect-error a size of the kit's theme, on a popup */}
    <DialogContent size="xl" />
    {/* @ts-expect-error a tone of the kit's theme, on an answer */}
    <AlertDialogAction tone="danger" />
    {/* @ts-expect-error a tone of this app's, on a part it has no rule for */}
    <Meter tone="alarm" value={1} aria-label="Pages read" />
    {/* @ts-expect-error an axis this app names no value for */}
    <Button size="sm" />
    {/* @ts-expect-error a part this app names nothing for */}
    <Table layout="cards" />
    {/* @ts-expect-error a cell of the kit's theme */}
    <TableCell variant="meta" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <AudioPlayer src="" variant="bare" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <Tabs variant="line" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <TextLink variant="hover" />
    {/* @ts-expect-error a layout of the kit's theme */}
    <Field layout="horizontal" />
    {/* @ts-expect-error a size of the kit's theme */}
    <Input size="lg" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <InputGroup variant="brand" />
  </>
);

type Loose = VariantValues<{ button: { variant: string[] } }>;

// @ts-expect-error a list without `as const` names no value, where `string` would let a typo in
export const loose: Loose['button']['variant'] = 'underlined';
