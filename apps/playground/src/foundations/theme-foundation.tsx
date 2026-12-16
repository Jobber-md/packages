'use client';

import { useId, useState } from 'react';
import type { CSSProperties } from 'react';

import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { Card, CardContent, CardTitle } from '@jobber-space/components/card';
import { Checkbox } from '@jobber-space/components/checkbox';
import { Input } from '@jobber-space/components/input';
import { Switch } from '@jobber-space/components/switch';
import { Tabs, TabsList, TabsTab } from '@jobber-space/components/tabs';
import { parseTheme, themeToStyle } from '@jobber-space/components/theme';
import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

import { cn } from '#/lib/cn';

import appTheme from '../../theme.config';

/** The two type scales: fluid roles for free text, fixed sizes inside controls. */
const fluidRoles = [
  ['text-heading-1', 'heading-1 · 600 · 24 → 28'],
  ['text-heading-2', 'heading-2 · 600 · 20 → 24'],
  ['text-heading-3', 'heading-3 · 600 · 17 → 18'],
  ['text-body', 'body · 400 · 15 → 16, line 1.6'],
] as const;

const fixedSizes = [
  ['text-xl', 'xl · 18/26'],
  ['text-lg', 'lg · 16/24'],
  ['text-md', 'md · 14/20'],
  ['text-sm', 'sm · 13/18'],
  ['text-xs', 'xs · 12/16'],
  ['text-2xs', '2xs · 11/14'],
] as const;

/** Romanian with every diacritic, Russian and English, and the digits as tables show them. */
const specimens = [
  ['ro', 'Șeful de tură își împărțea sarcinile: înregistrări, reclamații, țintă 95 %.'],
  ['ru', 'Съешь же ещё этих мягких французских булок, да выпей чаю: план 1 234 звонка.'],
  ['en', 'Sphinx of black quartz, judge my vow: 12 of 20 questions, 08:45 left.'],
] as const;

const swatches = [
  ['bg-surface', 'surface'],
  ['bg-surface-page', 'surface-page'],
  ['bg-surface-page-brand', 'surface-page-brand'],
  ['bg-surface-muted', 'surface-muted'],
  ['bg-neutral-subtle', 'neutral-subtle'],
  ['bg-neutral-subtle-hover', 'neutral-subtle-hover'],
  ['bg-neutral-subtle-pressed', 'neutral-subtle-pressed'],
  ['bg-primary', 'primary'],
  ['bg-primary-subtle', 'primary-subtle'],
  ['bg-danger', 'danger'],
  ['bg-success', 'success'],
  ['bg-warning', 'warning'],
  ['bg-surface-brand', 'surface-brand'],
  ['bg-surface-inverse', 'surface-inverse'],
  ['bg-accent-teal', 'accent-teal'],
  ['bg-accent-blue', 'accent-blue'],
  ['bg-accent-peach', 'accent-peach'],
  ['bg-accent-purple', 'accent-purple'],
  ['bg-accent-teal-strong', 'accent-teal-strong'],
  ['bg-accent-blue-strong', 'accent-blue-strong'],
  ['bg-accent-peach-strong', 'accent-peach-strong'],
  ['bg-accent-purple-strong', 'accent-purple-strong'],
] as const;

/**
 * Each tone's fills at rest, under the pointer and pressed, written out so Tailwind sees
 * every class: the solid fill with its label, the tint with the tone's text.
 */
const toneStates = [
  {
    tone: 'neutral',
    solid: ['bg-neutral', 'bg-neutral-hover', 'bg-neutral-pressed'],
    on: 'text-on-neutral',
    subtle: ['bg-neutral-subtle', 'bg-neutral-subtle-hover', 'bg-neutral-subtle-pressed'],
    text: 'text-neutral-muted',
  },
  {
    tone: 'primary',
    solid: ['bg-primary', 'bg-primary-hover', 'bg-primary-pressed'],
    on: 'text-on-primary',
    subtle: ['bg-primary-subtle', 'bg-primary-subtle-hover', 'bg-primary-subtle-pressed'],
    text: 'text-primary',
  },
  {
    tone: 'success',
    solid: ['bg-success', 'bg-success-hover', 'bg-success-pressed'],
    on: 'text-on-success',
    subtle: ['bg-success-subtle', 'bg-success-subtle-hover', 'bg-success-subtle-pressed'],
    text: 'text-success',
  },
  {
    tone: 'warning',
    solid: ['bg-warning', 'bg-warning-hover', 'bg-warning-pressed'],
    on: 'text-on-warning',
    subtle: ['bg-warning-subtle', 'bg-warning-subtle-hover', 'bg-warning-subtle-pressed'],
    text: 'text-warning',
  },
  {
    tone: 'danger',
    solid: ['bg-danger', 'bg-danger-hover', 'bg-danger-pressed'],
    on: 'text-on-danger',
    subtle: ['bg-danger-subtle', 'bg-danger-subtle-hover', 'bg-danger-subtle-pressed'],
    text: 'text-danger',
  },
  {
    tone: 'info',
    solid: ['bg-info', 'bg-info-hover', 'bg-info-pressed'],
    on: 'text-on-info',
    subtle: ['bg-info-subtle', 'bg-info-subtle-hover', 'bg-info-subtle-pressed'],
    text: 'text-info',
  },
] as const;

const stateNames = ['rest', 'hover', 'pressed'] as const;

const primaryTextStates = ['text-primary', 'text-primary-hover', 'text-primary-pressed'] as const;

const neutralBorderStates = [
  'border-neutral',
  'border-neutral-hover',
  'border-neutral-pressed',
] as const;

const roundnessSteps = ['0', '1', '2', '3', '4'] as const;

/** --density's steps: compact, as designed, roomy. */
const densitySteps = [
  ['0.875', 'Compact'],
  ['1', 'Default'],
  ['1.125', 'Roomy'],
] as const;

/**
 * The theme itself: type in three languages, the role colours, and the same
 * controls under another company colour, roundness and density, light and dark side
 * by side. Each preview is a `data-color-scheme` scope with the colours `generateColors` computes
 * from the company colour (`themeToStyle`), as company settings will; the radii and the
 * controls' sizes follow its --roundness and --density. The two tokens under each are the
 * playground's own (`theme.config.ts`): one fixed, one computed from the company colour.
 */
export function ThemeFoundation() {
  const [brand, setBrand] = useState('#64748b');
  const [roundness, setRoundness] = useState<string>('2');
  const [density, setDensity] = useState<string>('1');
  const theme = parseTheme({
    mode: 'simple',
    brand,
    roundness: Number(roundness),
    density: Number(density),
  });

  return (
    <>
      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Type · Geist
        </CardTitle>
        <CardContent className="gap-4">
          {[...fluidRoles, ...fixedSizes].map(([role, label]) => (
            <div key={role} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="w-48 shrink-0 text-sm text-neutral-subtle">{label}</span>
              <span className={cn(role, 'text-neutral')}>Șase țânțari, ăla: Обучение и тесты</span>
            </div>
          ))}
          <div className="flex flex-col gap-2 border-t border-neutral pt-4">
            {specimens.map(([lang, text]) => (
              <p key={lang} lang={lang} className="text-md text-neutral">
                <span className="mr-3 text-xs font-medium text-neutral-subtle uppercase">
                  {lang}
                </span>
                {text}
              </p>
            ))}
            <p className="text-md text-neutral-muted tabular-nums">
              0123456789 · 1 111 · 88:88 · 100 %
            </p>
            <p className="text-heading-3 text-neutral">ș ț ă â î Ș Ț Ă Â Î · ё й щ ъ Ё Й Щ</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Colour roles
        </CardTitle>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map(([fill, name]) => (
            <div key={name} className="flex flex-col gap-1.5">
              <span className={cn('h-10 rounded-md border border-neutral', fill)} />
              <span className="text-xs font-medium text-neutral-muted">{name}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          States · rest · hover · pressed
        </CardTitle>
        <CardContent className="gap-3">
          {toneStates.map(({ tone, solid, on, subtle, text }) => (
            <div key={tone} className="grid grid-cols-[5rem_1fr_1fr] items-center gap-3">
              <span className="text-xs font-medium text-neutral-muted">{tone}</span>
              <div className="grid grid-cols-3 gap-1.5">
                {solid.map((fill, index) => (
                  <span
                    key={fill}
                    title={fill}
                    className={cn('rounded-md px-2 py-1.5 text-xs font-medium', fill, on)}
                  >
                    {stateNames[index]}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {subtle.map((fill, index) => (
                  <span
                    key={fill}
                    title={fill}
                    className={cn('rounded-md px-2 py-1.5 text-xs font-medium', fill, text)}
                  >
                    {stateNames[index]}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="grid grid-cols-[5rem_1fr_1fr] items-center gap-3 border-t border-neutral pt-3">
            <span className="text-xs font-medium text-neutral-muted">text · border</span>
            <div className="grid grid-cols-3 gap-1.5">
              {primaryTextStates.map((color, index) => (
                <span key={color} title={color} className={cn('px-2 py-1.5 text-md', color)}>
                  {stateNames[index]}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {neutralBorderStates.map((border, index) => (
                <span
                  key={border}
                  title={border}
                  className={cn('rounded-md border px-2 py-1.5 text-xs text-neutral-muted', border)}
                >
                  {stateNames[index]}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Company colour · roundness · density · light and dark
        </CardTitle>
        <CardContent className="gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-md text-neutral">
              <input
                type="color"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className="h-control-md w-12 cursor-pointer rounded-md border border-control bg-surface"
              />
              <span className="tabular-nums">{brand}</span>
            </label>
            <ToggleGroup
              value={[roundness]}
              onValueChange={(value) => setRoundness(value[0] ?? roundness)}
              aria-label="Roundness"
            >
              {roundnessSteps.map((step) => (
                <Toggle key={step} value={step}>
                  {step}
                </Toggle>
              ))}
            </ToggleGroup>
            <ToggleGroup
              value={[density]}
              onValueChange={(value) => setDensity(value[0] ?? density)}
              aria-label="Density"
            >
              {densitySteps.map(([step, name]) => (
                <Toggle key={step} value={step}>
                  {name}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div
              data-color-scheme="light"
              style={themeToStyle(theme, 'light', { base: appTheme }) as CSSProperties}
              className="rounded-lg border border-neutral bg-surface p-5 text-neutral"
            >
              <ThemePreview label="Light" />
            </div>
            <div
              data-color-scheme="dark"
              style={themeToStyle(theme, 'dark', { base: appTheme }) as CSSProperties}
              className="rounded-lg border border-neutral bg-surface p-5 text-neutral"
            >
              <ThemePreview label="Dark" />
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

function ThemePreview({ label }: { label: string }) {
  const id = useId();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-heading-3 text-neutral">{label}</h3>
        <a href="#top" className="text-md text-primary underline-offset-3 hover:underline">
          Show all
        </a>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button>Create test</Button>
        <Button variant="outline" tone="neutral">
          Export
        </Button>
        <Button variant="ghost" tone="neutral">
          Cancel
        </Button>
        <Button tone="danger">Delete</Button>
      </div>
      <Input placeholder="Search tests" className="w-60" />
      <div className="flex flex-wrap items-center gap-4 text-md text-neutral">
        <span className="flex items-center gap-2">
          <Checkbox id={`${id}-chosen`} defaultChecked />
          <label htmlFor={`${id}-chosen`}>Chosen</label>
        </span>
        <span className="flex items-center gap-2">
          <Switch id={`${id}-on`} defaultChecked />
          <label htmlFor={`${id}-on`}>On</label>
        </span>
        <Badge>12</Badge>
      </div>
      <Tabs defaultValue="answers">
        <TabsList aria-label="Review">
          <TabsTab value="answers">Answers</TabsTab>
          <TabsTab value="pauses">Pause requests</TabsTab>
        </TabsList>
      </Tabs>
      <ul className="flex flex-col gap-1 text-sm">
        <li className="text-success">● Passed</li>
        <li className="text-danger">● Overdue</li>
        <li className="text-warning">● Expires soon</li>
        <li className="text-info">● In progress</li>
        <li className="rounded-md bg-primary-subtle px-2 py-1 text-primary">Current page</li>
      </ul>
      <p className="rounded-md bg-hero px-3 py-2 text-md text-neutral">
        <span className="font-medium text-promo">The playground’s own tokens:</span> the plate
        follows the company colour, the words in front don’t.
      </p>
      <Card size="sm">
        <CardTitle>Small card</CardTitle>
        <CardContent className="text-md text-neutral-muted">
          Its padding follows --density, its corners --roundness.
        </CardContent>
      </Card>
    </div>
  );
}
