/* Read by `pnpm typecheck` alone: the app's variants are the only ones. */
import { AlertDialogAction } from '@jobber-space/components/alert-dialog';
import { AudioPlayer } from '@jobber-space/components/audio-player';
import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { CopyButton } from '@jobber-space/components/copy-button';
import { DialogContent } from '@jobber-space/components/dialog';
import { Field } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { InputGroup } from '@jobber-space/components/input-group';
import { ProgressRing } from '@jobber-space/components/progress-ring';
import { Tabs } from '@jobber-space/components/tabs';
import { TextLink } from '@jobber-space/components/text-link';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

export const own = (
  <>
    <Button variant="underlined" tone="alarm" />
    <ToggleGroup variant="stamps" />
    <Badge tone="alarm" />
    <ProgressRing size="seal" value={1} />
    <DialogContent size="folio" />
    <AlertDialogAction tone="alarm" />
    <CopyButton variant="word" />
    <AudioPlayer src="" variant="strip" />
    <Tabs variant="notes" />
    <TextLink underline="dotted" />
    <Field orientation="ledger" />
    <Input size="headline" />
    <InputGroup surface="ledger" />
  </>
);

export const themes = (
  <>
    {/* @ts-expect-error a variant of the kit's theme, which this app has no look for */}
    <Button variant="solid" />
    {/* @ts-expect-error a tone of the kit's theme */}
    <Button tone="primary" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <ToggleGroup variant="segmented" />
    {/* @ts-expect-error a tone of the kit's theme, on a mark too */}
    <Badge tone="danger" />
    {/* @ts-expect-error a size of the kit's theme */}
    <ProgressRing size="lg" value={1} />
    {/* @ts-expect-error a size of the kit's theme, on a popup */}
    <DialogContent size="xl" />
    {/* @ts-expect-error a tone of the kit's theme, on an answer */}
    <AlertDialogAction tone="danger" />
    {/* @ts-expect-error a variant of the kit's theme, on a button of its own */}
    <CopyButton variant="ghost" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <AudioPlayer src="" variant="card" />
    {/* @ts-expect-error a variant of the kit's theme */}
    <Tabs variant="line" />
    {/* @ts-expect-error an underline of the kit's theme */}
    <TextLink underline="hover" />
    {/* @ts-expect-error an orientation of the kit's theme */}
    <Field orientation="horizontal" />
    {/* @ts-expect-error a size of the kit's theme */}
    <Input size="lg" />
    {/* @ts-expect-error a surface of the kit's theme */}
    <InputGroup surface="brand" />
  </>
);
