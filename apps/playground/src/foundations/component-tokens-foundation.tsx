'use client';

import {
  BoldIcon,
  CopyIcon,
  ItalicIcon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react';
import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { Badge } from '@jobber-space/components/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jobber-space/components/breadcrumb';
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
import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from '@jobber-space/components/data-list';
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@jobber-space/components/dialog';
import type { DialogSize } from '@jobber-space/components/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@jobber-space/components/drawer';
import { IconTile } from '@jobber-space/components/icon-tile';
import { Input } from '@jobber-space/components/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@jobber-space/components/input-group';
import {
  Menu,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@jobber-space/components/menu';
import { Meter } from '@jobber-space/components/meter';
import { NumberInput } from '@jobber-space/components/number-input';
import { Pagination } from '@jobber-space/components/pagination';
import {
  Popover,
  PopoverArrow,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@jobber-space/components/popover';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import {
  Row,
  RowBody,
  RowEnd,
  RowList,
  RowMeta,
  RowTitle,
} from '@jobber-space/components/row-list';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@jobber-space/components/select';
import { Slider } from '@jobber-space/components/slider';
import { Status, StatusIndicator } from '@jobber-space/components/status';
import { Switch } from '@jobber-space/components/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableFrameFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';
import type { TableSize } from '@jobber-space/components/table';
import { Tabs, TabsBar, TabsList, TabsTab } from '@jobber-space/components/tabs';
import { componentTokens, parseTheme, themeToCss } from '@jobber-space/components/theme';
import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from '@jobber-space/components/tooltip';

import { SidebarDemo } from '#/catalog/demos/sidebar-demo';

import { Overview, overviewLook } from './component-tokens-overview';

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

/** The same for what opens over the page: rounder, roomier, the highlighted row in ink. */
const popupLook = {
  '--popup-radius': '1.25rem',
  '--popup-padding': '0.5rem',
  '--popup-border-width': '2px',
  '--popup-item-height': '2.75rem',
  '--popup-item-padding': '0.75rem',
  '--popup-item-bg-hover': 'var(--surface-inverse)',
  '--popup-item-text-hover': 'var(--text-inverse)',
  '--popup-item-icon-hover': 'var(--text-inverse)',
  '--popup-item-selected-text': 'var(--text-success)',
  '--popup-item-selected-icon': 'var(--text-success)',
  '--menu-width': '16rem',
  '--popover-padding': '1.5rem',
  '--popover-title-font-size': 'var(--text-heading-2)',
  '--popover-title-line-height': 'var(--text-heading-2--line-height)',
  '--dialog-width': '28rem',
  '--dialog-radius': '2rem',
  '--dialog-padding': '2rem',
  '--dialog-gap': '2rem',
  '--dialog-border-width': '0px',
  '--drawer-width': '22rem',
  '--drawer-radius': '2rem',
  '--drawer-padding': '1.5rem',
  '--tooltip-bg': 'var(--surface-overlay)',
  '--tooltip-text': 'var(--text-neutral)',
  '--tooltip-shadow': 'var(--elevation-overlay)',
  '--tooltip-padding': '0.5rem 0.75rem',
  '--tooltip-radius': 'var(--radius-md)',
} satisfies Record<`--${string}`, string>;

/** The same for lists and navigation: a calmer table, a sidebar in ink. */
const dataLook = {
  '--table-radius': '1.25rem',
  '--table-padding': '1.5rem',
  '--table-border': 'var(--border-control)',
  '--table-row-border': 'var(--border-neutral)',
  '--table-row-height': '4rem',
  '--table-head-height': '2.5rem',
  '--table-head-bg': 'transparent',
  '--table-head-font-size': 'var(--text-xs)',
  '--table-row-selected-bg': 'var(--bg-success-subtle)',
  '--table-row-selected-bg-hover': 'var(--bg-success-subtle-hover)',
  '--table-name-font-weight': '600',
  '--row-padding': '1rem',
  '--row-padding-block': '0.75rem',
  '--row-radius': '1rem',
  '--row-title-font-weight': '600',
  '--row-meta-font-size': 'var(--text-sm)',
  '--row-meta-line-height': 'var(--text-sm--line-height)',
  '--data-list-item-gap': '2.5rem',
  '--data-list-item-value-font-weight': '600',
  '--breadcrumb-gap': '0.5rem',
  '--breadcrumb-font-size': 'var(--text-sm)',
  '--breadcrumb-page-font-weight': '600',
  '--pagination-height': '2.25rem',
  '--pagination-radius': '999px',
  '--pagination-link-width': '2.25rem',
  '--pagination-link-selected-bg': 'var(--surface-inverse)',
  '--pagination-link-selected-text': 'var(--text-inverse)',
} satisfies Record<`--${string}`, string>;

const sidebarLook = {
  '--sidebar-bg': 'var(--surface-inverse)',
  '--sidebar-text': 'var(--text-inverse)',
  '--sidebar-border': 'transparent',
  '--sidebar-separator-border': 'color-mix(in oklab, var(--text-inverse) 20%, transparent)',
  '--sidebar-radius': '1.25rem',
  '--sidebar-item-height': '2.5rem',
  '--sidebar-item-radius': '999px',
  '--sidebar-item-icon': 'var(--text-inverse)',
  '--sidebar-item-bg-hover': 'color-mix(in oklab, var(--text-inverse) 12%, transparent)',
  '--sidebar-item-bg-pressed': 'color-mix(in oklab, var(--text-inverse) 24%, transparent)',
  '--sidebar-item-selected-bg': 'var(--surface)',
  '--sidebar-item-selected-text': 'var(--text-neutral)',
  '--sidebar-item-selected-icon': 'var(--text-neutral)',
  '--sidebar-sub-item-text': 'var(--text-inverse)',
  '--sidebar-footer-text': 'var(--text-inverse)',
  '--sidebar-label-text': 'var(--text-inverse)',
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
          What opens over the page · the kit&apos;s look, and an app&apos;s
        </CardTitle>
        <CardContent className="gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-neutral p-5">
              <Popups />
            </div>
            <div
              className="min-w-0 rounded-lg border border-neutral p-5"
              style={popupLook as CSSProperties}
            >
              <Popups />
            </div>
          </div>
          <Look variables={popupLook} />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Tables, lists and pages · the kit&apos;s look, and an app&apos;s
        </CardTitle>
        <CardContent className="gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-neutral p-5">
              <Data />
            </div>
            <div
              className="min-w-0 rounded-lg border border-neutral p-5"
              style={dataLook as CSSProperties}
            >
              <Data />
            </div>
          </div>
          <Look variables={dataLook} />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          The sidebar · the kit&apos;s look, and an app&apos;s
        </CardTitle>
        <CardContent className="gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="min-w-0">
              <AppSidebar />
            </div>
            <div className="min-w-0" style={sidebarLook as CSSProperties}>
              <AppSidebar />
            </div>
          </div>
          <Look variables={sidebarLook} />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Dates, charts and the rest of a page · the kit&apos;s look, and an app&apos;s
        </CardTitle>
        <CardContent className="gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-neutral p-5">
              <Overview />
            </div>
            <div
              className="min-w-0 rounded-lg border border-neutral p-5"
              style={overviewLook as CSSProperties}
            >
              <Overview />
            </div>
          </div>
          <Look variables={overviewLook} />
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
            <Invite size="xs">Open an xs dialog</Invite>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Avatar size="2xl">
              <AvatarFallback>AR</AvatarFallback>
            </Avatar>
            <IconTile size="2xl" variant="soft" tone="primary">
              <MailIcon aria-hidden />
            </IconTile>
          </div>
          <Tests size="xs" />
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

function Invite({ size, children }: { size?: DialogSize; children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" tone="neutral" />}>{children}</DialogTrigger>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>Invite a colleague</DialogTitle>
          <DialogDescription>They get an email with a link to join.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Send</DialogClose>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  );
}

const departments = [
  { value: 'care', label: 'Customer care' },
  { value: 'sales', label: 'Sales' },
  { value: 'training', label: 'Training' },
];

function Popups() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select items={departments} defaultValue="sales">
        <SelectTrigger aria-label="Department" className="w-44" />
        <SelectContent>
          {departments.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Menu>
        <MenuTrigger render={<Button variant="outline" tone="neutral" />}>Menu</MenuTrigger>
        <MenuContent align="start">
          <MenuItem>
            <PencilIcon aria-hidden />
            Edit
          </MenuItem>
          <MenuItem>
            <CopyIcon aria-hidden />
            Duplicate
          </MenuItem>
          <MenuCheckboxItem value="shuffle" defaultChecked>
            <MenuCheckboxItemIndicator />
            Shuffle the questions
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuItem tone="danger">
            <Trash2Icon aria-hidden />
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>
          Popover
        </PopoverTrigger>
        <PopoverContent className="w-72">
          <PopoverArrow />
          <PopoverHeader>
            <PopoverTitle>Before the retake</PopoverTitle>
            <PopoverDescription>Read chapter 3 of the call script first.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <Invite>Dialog</Invite>
      <Drawer side="right">
        <DrawerTrigger render={<Button variant="outline" tone="neutral" />}>Drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Calls to review</DrawerTitle>
            <DrawerDescription>Three calls scored below 70%.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" tone="neutral" />}>
          Tooltip
        </TooltipTrigger>
        <TooltipContent>
          <TooltipArrow />
          Opens on hover and on focus
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

const tests = [
  { name: 'Customer care basics', status: 'Published', changed: '12 Nov' },
  { name: 'Order intake', status: 'Draft', changed: '9 Nov' },
  { name: 'Hotline, wave 3', status: 'Published', changed: '2 Nov' },
];

function Tests({ size }: { size?: TableSize }) {
  return (
    <TableFrame>
      <Table size={size}>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-end">Changed</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tests.map(({ name, status, changed }, index) => (
            <TableRow key={name} data-state={index === 1 ? 'selected' : undefined}>
              <TableCell kind="name">{name}</TableCell>
              <TableCell kind="fact">{status}</TableCell>
              <TableCell kind="meta" className="text-end">
                {changed}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TableFrameFooter>1–3 of 29</TableFrameFooter>
    </TableFrame>
  );
}

function Data() {
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb aria-label="Path">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#tests">Tests</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Customer care basics</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Tests />
      <RowList>
        {tests.slice(0, 2).map(({ name, status, changed }) => (
          <Row key={name}>
            <RowBody>
              <RowTitle>{name}</RowTitle>
              <RowMeta>Changed on {changed}</RowMeta>
            </RowBody>
            <RowEnd>
              <Badge>{status}</Badge>
            </RowEnd>
          </Row>
        ))}
      </RowList>
      <DataList orientation="horizontal">
        <DataListItem>
          <DataListItemLabel>Department</DataListItemLabel>
          <DataListItemValue>Customer care</DataListItemValue>
        </DataListItem>
        <DataListItem>
          <DataListItemLabel>Pass mark</DataListItemLabel>
          <DataListItemValue>80%</DataListItemValue>
        </DataListItem>
      </DataList>
      <Pagination aria-label="Pages" defaultPage={2} pageCount={5} />
    </div>
  );
}

function AppSidebar() {
  return (
    <SidebarDemo
      variant="floating"
      side="start"
      collapsible="icon"
      inset="flush"
      subItems
      badge
      team={false}
      footer
    />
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
