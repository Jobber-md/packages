'use client';

import { PlusIcon } from 'lucide-react';
import { useId } from 'react';
import type { CSSProperties } from 'react';

import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@jobber-space/components/card';
import { Input } from '@jobber-space/components/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@jobber-space/components/input-group';
import { Meter } from '@jobber-space/components/meter';
import { NumberInput } from '@jobber-space/components/number-input';
import { Status, StatusIndicator } from '@jobber-space/components/status';
import { componentTokens, parseTheme, themeToCss } from '@jobber-space/components/theme';

/** A look of an app's own, as it would stand on `:root`: here on one part of the page. */
const look = {
  '--button-radius': '999px',
  '--button-height': '2.75rem',
  '--button-padding': '1.375rem',
  '--button-font-weight': '600',
  '--button-outline-border': 'var(--border-neutral)',
  '--badge-radius': '999px',
  '--badge-height': '1.625rem',
  '--badge-padding': '0.625rem',
  '--input-height': '2.75rem',
  '--input-radius': '0.875rem',
  '--input-padding': '1rem',
  '--input-border-width': '2px',
  '--input-bg': 'var(--surface-muted)',
  '--card-radius': '1.5rem',
  '--card-padding': '2rem',
  '--card-shadow': 'none',
  '--card-border-width': '1px',
  '--card-header-gap': '0.75rem',
} satisfies Record<`--${string}`, string>;

/** A tone the kit doesn't have, computed from one colour as the kit's own are. */
const premium = themeToCss(parseTheme({ mode: 'advanced', tones: { premium: '#7c3aed' } }));

const variants = ['solid', 'soft', 'outline', 'ghost', 'link'] as const;

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

/** The tokens by the component they belong to, in the list's order. */
const groups = Map.groupBy(componentTokens, ({ component }) => component);

/**
 * The components' own variables: the same form as the kit draws it and with a look of an app's
 * own, a tone and two sizes the kit doesn't have, and the list of every variable.
 */
export function ComponentTokensFoundation() {
  return (
    <>
      <style>{premium}</style>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          The kit&apos;s look, and an app&apos;s
        </CardTitle>
        <CardContent className="gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-surface-page p-5">
              <Sample />
            </div>
            <div className="rounded-lg bg-surface-page p-5" style={look as CSSProperties}>
              <Sample />
            </div>
          </div>
          <dl className="grid gap-x-6 gap-y-1 font-mono text-xs sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(look).map(([name, value]) => (
              <div key={name} className="flex gap-2">
                <dt className="text-neutral">{name}:</dt>
                <dd className="text-neutral-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          A tone of an app&apos;s own
        </CardTitle>
        <CardContent className="gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {variants.map((variant) => (
              <Button key={variant} variant={variant} tone="premium">
                Upgrade
              </Button>
            ))}
            <Badge tone="premium">New</Badge>
            <Badge tone="premium" variant="solid">
              New
            </Badge>
            <Badge tone="premium" variant="outline">
              New
            </Badge>
            <Status tone="premium">
              <StatusIndicator />
              Premium plan
            </Status>
          </div>
          <Alert tone="premium">
            <AlertBody>
              <AlertTitle>Reports are part of the premium plan.</AlertTitle>
            </AlertBody>
          </Alert>
          <Meter tone="premium" value={64} aria-label="Reports used this month" />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Sizes of an app&apos;s own · xs and 2xl
        </CardTitle>
        <CardContent className="gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {sizes.map((size) => (
              <Button key={size} size={size}>
                <PlusIcon aria-hidden />
                {size}
              </Button>
            ))}
            {sizes.map((size) => (
              <Button
                key={size}
                size={size}
                variant="outline"
                tone="neutral"
                aria-label={`Add, ${size}`}
              >
                <PlusIcon aria-hidden />
              </Button>
            ))}
          </div>
          <Input size="2xl" aria-label="Email" placeholder="ana@example.com" className="max-w-80" />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Every variable · {componentTokens.length}
        </CardTitle>
        <CardContent className="gap-6">
          {[...groups].map(([component, tokens]) => (
            <section key={component} className="flex flex-col gap-2">
              <h3 className="text-md font-medium text-neutral">{component}</h3>
              <dl className="flex flex-col gap-1 font-mono text-xs">
                {tokens.map(({ name, defaults }) => (
                  <div key={name} className="grid gap-x-4 sm:grid-cols-[18rem_1fr]">
                    <dt className="text-neutral">--{name}</dt>
                    <dd className="text-neutral-muted">{defaults.join(' · ')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

function Sample() {
  const id = useId();

  return (
    <Card render={<section aria-labelledby={id} />}>
      <CardHeader>
        <CardTitle id={id} level={3}>
          Invite a colleague <Badge tone="info">Beta</Badge>
        </CardTitle>
        <CardDescription>They get an email with a link to join.</CardDescription>
      </CardHeader>
      <CardContent className="gap-3">
        <Input aria-label="Email" placeholder="ana@example.com" />
        <InputGroup>
          <InputGroupAddon>@</InputGroupAddon>
          <InputGroupInput aria-label="Username" placeholder="ana" />
        </InputGroup>
        <NumberInput aria-label="Seats" defaultValue={3} />
      </CardContent>
      <CardFooter>
        <Button>Send</Button>
        <Button variant="outline" tone="neutral">
          Cancel
        </Button>
      </CardFooter>
    </Card>
  );
}
