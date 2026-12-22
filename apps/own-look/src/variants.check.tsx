/* Read by `pnpm typecheck` alone: the app's variants are the only ones. */
import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { ProgressRing } from '@jobber-space/components/progress-ring';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

export const own = (
  <>
    <Button variant="underlined" tone="alarm" />
    <ToggleGroup variant="stamps" />
    <Badge tone="alarm" />
    <ProgressRing size="seal" value={1} />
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
  </>
);
