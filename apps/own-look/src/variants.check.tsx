/* Read by `pnpm typecheck` alone: the app's variants are the only ones. */
import { Button } from '@jobber-space/components/button';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

export const own = (
  <>
    <Button variant="underlined" tone="alarm" />
    <ToggleGroup variant="stamps" />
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
  </>
);
