'use client';

import { BoldIcon, ItalicIcon, MailIcon, PhoneIcon, PlusIcon } from 'lucide-react';
import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';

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
import { Checkbox } from '@jobber-space/components/checkbox';
import { Chip, ChipCount, ChipGroup } from '@jobber-space/components/chip';
import { Input } from '@jobber-space/components/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@jobber-space/components/input-group';
import { Meter } from '@jobber-space/components/meter';
import { NumberInput } from '@jobber-space/components/number-input';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';
import { Slider } from '@jobber-space/components/slider';
import { Status, StatusIndicator } from '@jobber-space/components/status';
import { Switch } from '@jobber-space/components/switch';
import { Tabs, TabsBar, TabsList, TabsTab } from '@jobber-space/components/tabs';
import { componentTokens, parseTheme, themeToCss } from '@jobber-space/components/theme';
import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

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

/** The same for what one chooses with: larger, with corners of its own, the chosen in ink. */
const choiceLook = {
  '--checkbox-size': '1.25rem',
  '--checkbox-icon-size': '1rem',
  '--checkbox-radius': '999px',
  '--checkbox-selected-bg': 'var(--surface-inverse)',
  '--radio-size': '1.25rem',
  '--radio-indicator-size': '0.5rem',
  '--radio-selected-bg': 'var(--surface-inverse)',
  '--radio-tile-radius': '999px',
  '--radio-tile-selected-bg': 'var(--surface-inverse)',
  '--radio-tile-selected-border': 'var(--surface-inverse)',
  '--radio-tile-selected-text': 'var(--text-inverse)',
  '--switch-width': '3rem',
  '--switch-height': '1.75rem',
  '--switch-thumb-size': '1.5rem',
  '--switch-selected-bg': 'var(--bg-success)',
  '--slider-track-size': '0.625rem',
  '--slider-thumb-size': '1.5rem',
  '--slider-indicator-bg': 'var(--surface-inverse)',
  '--chip-height': '2.5rem',
  '--chip-padding': '1rem',
  '--chip-radius': 'var(--radius-md)',
  '--chip-selected-bg': 'var(--surface-inverse)',
  '--chip-selected-bg-hover': 'var(--surface-inverse)',
  '--chip-selected-text': 'var(--text-inverse)',
  '--toggle-radius': '999px',
  '--toggle-selected-bg': 'var(--bg-success-subtle)',
  '--toggle-selected-text': 'var(--text-success)',
  '--tabs-indicator-bg': 'var(--text-neutral)',
  '--tabs-indicator-size': '3px',
  '--tabs-list-gap': '2rem',
  '--segmented-control-radius': '999px',
  '--segmented-control-padding': '0.25rem',
  '--segmented-control-item-radius': '999px',
  '--segmented-control-item-selected-bg': 'var(--surface-inverse)',
  '--segmented-control-item-selected-text': 'var(--text-inverse)',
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
          <Look variables={look} />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          What one chooses with · the kit&apos;s look, and an app&apos;s
        </CardTitle>
        <CardContent className="gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-neutral p-5">
              <Choices />
            </div>
            <div
              className="min-w-0 rounded-lg border border-neutral p-5"
              style={choiceLook as CSSProperties}
            >
              <Choices />
            </div>
          </div>
          <Look variables={choiceLook} />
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
          <div className="flex flex-wrap items-center gap-3">
            <ChipGroup size="2xl" aria-label="Courses, 2xl" defaultValue={['all']}>
              <Chip value="all">
                All<ChipCount>29</ChipCount>
              </Chip>
              <Chip value="mine">
                <MailIcon aria-hidden />
                Mine
              </Chip>
            </ChipGroup>
            <SegmentedControl size="2xl" aria-label="View, 2xl" defaultValue="list">
              <SegmentedControlIndicator />
              <SegmentedControlItem value="list">List</SegmentedControlItem>
              <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
            </SegmentedControl>
            <Tabs size="2xl" defaultValue="list">
              <TabsList aria-label="Section, 2xl">
                <TabsTab value="list">Lessons</TabsTab>
                <TabsTab value="grid">People</TabsTab>
              </TabsList>
            </Tabs>
          </div>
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

function Look({ variables }: { variables: Record<string, string> }) {
  return (
    <dl className="grid gap-x-6 gap-y-1 font-mono text-xs sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(variables).map(([name, value]) => (
        <div key={name} className="flex flex-wrap gap-x-2">
          <dt className="text-neutral">{name}:</dt>
          <dd className="text-neutral-muted">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Choice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex items-center gap-2">
      {children}
      {label}
    </label>
  );
}

function Choices() {
  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex flex-wrap items-center gap-4 text-md text-neutral">
        <Choice label="Weekly report">
          <Checkbox defaultChecked />
        </Choice>
        <Choice label="News">
          <Checkbox />
        </Choice>
        <Choice label="Reminders">
          <Switch defaultChecked />
        </Choice>
        <Switch aria-label="Sounds" />
      </div>
      <div className="flex flex-wrap items-center gap-4 text-md text-neutral">
        <RadioGroup aria-label="Plan" defaultValue="team" className="flex-row gap-4">
          <Choice label="Team">
            <Radio value="team" />
          </Choice>
          <Choice label="Solo">
            <Radio value="solo" />
          </Choice>
        </RadioGroup>
        <RadioGroup aria-label="Channel" defaultValue="phone" className="flex-row gap-1.5">
          <Radio variant="tile" value="phone" aria-label="Phone">
            <PhoneIcon aria-hidden />
          </Radio>
          <Radio variant="tile" value="email" aria-label="Email">
            <MailIcon aria-hidden />
          </Radio>
        </RadioGroup>
      </div>
      <Slider defaultValue={[20, 70]} thumbLabels={['Minimum price', 'Maximum price']} />
      <ChipGroup aria-label="Courses" defaultValue={['all']}>
        <Chip value="all">
          All<ChipCount>29</ChipCount>
        </Chip>
        <Chip value="mine">
          <MailIcon aria-hidden />
          Mine
        </Chip>
        <Chip value="done">Done</Chip>
      </ChipGroup>
      <Tabs variant="line" defaultValue="lessons" className="w-full">
        <TabsBar>
          <TabsList aria-label="Course">
            <TabsTab value="lessons">Lessons</TabsTab>
            <TabsTab value="people">People</TabsTab>
          </TabsList>
        </TabsBar>
      </Tabs>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl aria-label="Period" defaultValue="week">
          <SegmentedControlIndicator />
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
        </SegmentedControl>
        <Tabs defaultValue="open">
          <TabsList aria-label="Tasks">
            <TabsTab value="open">Open</TabsTab>
            <TabsTab value="closed">Closed</TabsTab>
          </TabsList>
        </Tabs>
        <ToggleGroup aria-label="View" defaultValue={['list']}>
          <Toggle value="list">List</Toggle>
          <Toggle value="grid">Grid</Toggle>
        </ToggleGroup>
        <ToggleGroup variant="separate" multiple aria-label="Text style" defaultValue={['bold']}>
          <Toggle value="bold" aria-label="Bold">
            <BoldIcon aria-hidden />
          </Toggle>
          <Toggle value="italic" aria-label="Italic">
            <ItalicIcon aria-hidden />
          </Toggle>
        </ToggleGroup>
      </div>
    </div>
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
