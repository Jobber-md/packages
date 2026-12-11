'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { Card, CardContent, CardTitle } from '@jobber-space/components/card';
import { Checkbox } from '@jobber-space/components/checkbox';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@jobber-space/components/code-block';
import { CopyButton } from '@jobber-space/components/copy-button';
import { Input } from '@jobber-space/components/input';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';
import { Switch } from '@jobber-space/components/switch';
import { Tabs, TabsList, TabsTab } from '@jobber-space/components/tabs';
import {
  colorTokens,
  contrast,
  parseTheme,
  readTokens,
  themeToCss,
  themeToStyle,
} from '@jobber-space/components/theme';
import type {
  ColorToken,
  ColorTokenGroup,
  ColorTokenInfo,
  SchemeToken,
  ThemeColors,
  ThemeIssue,
  ThemeSeeds,
} from '@jobber-space/components/theme';

/*
 * The theme at run time, as an app's settings screen would offer it (docs/css-proposal.md, 3.10):
 * a simple mode of one colour and an advanced one of tokens by hand, light and dark apart. The
 * kit gives the data and the functions; which groups an app opens to its users, and whether it
 * blocks a weak pair, are the app's calls. This page opens every group and blocks nothing.
 */

type Mode = 'simple' | 'advanced';

type Scheme = 'light' | 'dark';

/** The colours the previews computed, and the theme's CSS they were read for. */
type Measured = Record<Scheme, Partial<Record<ColorToken, string>>> & { css: string };

/** A pair under its threshold, in one scheme. */
interface Weak {
  scheme: Scheme;
  token: ColorToken;
  on: ColorToken;
  lc: number;
  needed: number;
}

const groups: { value: ColorTokenGroup; label: string }[] = [
  { value: 'seed', label: 'Seeds' },
  { value: 'surface', label: 'Surfaces' },
  { value: 'text', label: 'Text' },
  { value: 'fill', label: 'Fills' },
  { value: 'tint', label: 'Tints' },
  { value: 'border', label: 'Borders' },
  { value: 'focus', label: 'Focus' },
  { value: 'accent', label: 'Accents' },
  { value: 'chart', label: 'Charts' },
];

const seedNames: Record<string, keyof ThemeSeeds> = {
  'seed-brand': 'brand',
  'seed-ok': 'ok',
  'seed-bad': 'bad',
  'seed-warn': 'warn',
  'seed-info': 'info',
  'seed-neutral': 'neutral',
};

const roundnessSteps = ['0', '1', '2', '3', '4'] as const;

const densitySteps = [
  ['0.875', 'Compact'],
  ['1', 'Default'],
  ['1.125', 'Roomy'],
] as const;

/* Invented brand colours to start from. */
const samples = ['#0f766e', '#e11d48', '#fde047', '#4f46e5', '#64748b'] as const;

/** Every pair of the theme under its threshold, as the browser computed the colours. */
function weakPairs(measured: Measured): Weak[] {
  const weak: Weak[] = [];

  for (const scheme of ['light', 'dark'] as const) {
    const colors = measured[scheme];
    const base = colors.surface ?? (scheme === 'light' ? '#ffffff' : '#111111');

    for (const info of colorTokens) {
      for (const pair of info.contrast) {
        const text = colors[info.name];
        const background = colors[pair.on];

        if (text === undefined || background === undefined) {
          continue;
        }

        const lc = contrast(text, background, base);

        if (Number.isFinite(lc) && Math.abs(lc) < pair.lc) {
          weak.push({ scheme, token: info.name, on: pair.on, lc, needed: pair.lc });
        }
      }
    }
  }

  return weak;
}

/** The draft as an app would store it: only what is set. */
function draftTheme(
  mode: Mode,
  brand: string,
  seeds: ThemeSeeds,
  light: ThemeColors,
  dark: ThemeColors,
  roundness: string,
  density: string,
) {
  const shape = {
    ...(roundness === '2' ? {} : { roundness: Number(roundness) }),
    ...(density === '1' ? {} : { density: Number(density) }),
  };

  return mode === 'simple' ? { mode, brand, ...shape } : { mode, seeds, light, dark, ...shape };
}

/** Removes a key from a record, keeping the rest. */
function without<Key extends string>(record: Partial<Record<Key, string>>, key: Key) {
  const { [key]: _removed, ...rest } = record;

  return rest as Partial<Record<Key, string>>;
}

export function ThemeEditor() {
  const [mode, setMode] = useState<Mode>('simple');
  const [brand, setBrand] = useState<string>(samples[0]);
  const [seeds, setSeeds] = useState<ThemeSeeds>({});
  const [light, setLight] = useState<ThemeColors>({});
  const [dark, setDark] = useState<ThemeColors>({});
  const [roundness, setRoundness] = useState('2');
  const [density, setDensity] = useState('1');
  const [group, setGroup] = useState<ColorTokenGroup>('seed');
  const [measured, setMeasured] = useState<Measured>({ css: '', light: {}, dark: {} });
  const lightPreview = useRef<HTMLDivElement>(null);
  const darkPreview = useRef<HTMLDivElement>(null);

  const draft = draftTheme(mode, brand, seeds, light, dark, roundness, density);
  const issues: ThemeIssue[] = [];
  const theme = parseTheme(draft, (issue) => issues.push(issue));
  const css = themeToCss(theme);
  const invalid = new Set(issues.map((issue) => issue.path));

  // What the browser shows is read back from the previews, for this CSS: generateColors' values as CSS resolved them.
  useEffect(() => {
    if (lightPreview.current && darkPreview.current) {
      setMeasured({
        css,
        light: readTokens(lightPreview.current),
        dark: readTokens(darkPreview.current),
      });
    }
  }, [css, lightPreview, darkPreview]);

  const weak = weakPairs(measured);

  const setToken = (scheme: Scheme, token: SchemeToken, value: string) => {
    const set = scheme === 'light' ? setLight : setDark;

    set((current) =>
      value.trim() === '' ? without(current, token) : { ...current, [token]: value },
    );
  };

  const setSeed = (seed: keyof ThemeSeeds, value: string) =>
    setSeeds((current) =>
      value.trim() === '' ? without(current, seed) : { ...current, [seed]: value },
    );

  const reset = () => {
    setSeeds({});
    setLight({});
    setDark({});
  };

  return (
    <>
      <p className="text-body text-neutral-muted">
        What a settings screen of an app can offer with{' '}
        <code className="font-mono text-md">@jobber-space/components/theme</code>: one colour, or
        any token by hand. Only what is set is stored; generateColors computes the rest, and the
        page reads the result back to measure contrast. Weak pairs are shown, never blocked.
      </p>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Mode · shape
        </CardTitle>
        <CardContent className="gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <SegmentedControl
              aria-label="Mode"
              value={mode}
              onValueChange={(value) => setMode(value as Mode)}
            >
              <SegmentedControlIndicator />
              <SegmentedControlItem value="simple">Simple</SegmentedControlItem>
              <SegmentedControlItem value="advanced">Advanced</SegmentedControlItem>
            </SegmentedControl>
            <SegmentedControl
              aria-label="Roundness"
              value={roundness}
              onValueChange={(value) => setRoundness(String(value))}
            >
              <SegmentedControlIndicator />
              {roundnessSteps.map((step) => (
                <SegmentedControlItem key={step} value={step}>
                  {step}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <SegmentedControl
              aria-label="Density"
              value={density}
              onValueChange={(value) => setDensity(String(value))}
            >
              <SegmentedControlIndicator />
              {densitySteps.map(([step, name]) => (
                <SegmentedControlItem key={step} value={step}>
                  {name}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>

          {mode === 'simple' ? (
            <div className="flex flex-wrap items-center gap-3">
              <ColorField
                label="Brand colour"
                picker
                value={brand}
                onChange={setBrand}
                invalid={invalid.has('brand')}
              />
              {samples.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  aria-label={`Brand colour ${sample}`}
                  onClick={() => setBrand(sample)}
                  className="size-control-sm rounded-md border border-neutral focus-ring"
                  style={{ background: sample }}
                />
              ))}
            </div>
          ) : (
            <AdvancedTokens
              group={group}
              onGroupChange={setGroup}
              seeds={seeds}
              light={light}
              dark={dark}
              measured={measured}
              invalid={invalid}
              onSeedChange={setSeed}
              onTokenChange={setToken}
              onReset={reset}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          Preview · light and dark
        </CardTitle>
        <CardContent className="gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div
              ref={lightPreview}
              data-seed-scope="light"
              style={themeToStyle(theme, 'light') as CSSProperties}
              className="rounded-lg border border-neutral bg-surface p-5 text-neutral"
            >
              <Preview label="Light" />
            </div>
            <div
              ref={darkPreview}
              data-seed-scope
              data-color-scheme="dark"
              style={themeToStyle(theme, 'dark') as CSSProperties}
              className="rounded-lg border border-neutral bg-surface p-5 text-neutral"
            >
              <Preview label="Dark" />
            </div>
          </div>
          <Contrast weak={weak} />
        </CardContent>
      </Card>

      <Card>
        <CardTitle level={2} className="text-sm font-semibold text-neutral-muted">
          What the app stores and what it puts in its head
        </CardTitle>
        <CardContent className="gap-4">
          <Output title="Theme (JSON)" text={JSON.stringify(theme, null, 2)} />
          <Output
            title="themeToCss(parseTheme(theme))"
            text={css || '/* Nothing set: the kit’s own theme. */'}
          />
          {issues.length > 0 && (
            <Alert tone="danger">
              <AlertBody>
                <AlertTitle>Left out by parseTheme</AlertTitle>
                <ul className="text-md">
                  {issues.map((issue) => (
                    <li key={issue.path}>
                      <code className="font-mono">{issue.path}</code>: {issue.message}
                    </li>
                  ))}
                </ul>
              </AlertBody>
            </Alert>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function Output({ title, text }: { title: string; text: string }) {
  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>{title}</CodeBlockTitle>
        <CodeBlockActions>
          <CopyButton text={text} aria-label={`Copy ${title}`} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent maxHeight="md" aria-label={title}>
        {text}
      </CodeBlockContent>
    </CodeBlock>
  );
}

/**
 * A colour typed in, any CSS colour; a seed has the system's picker beside it too, for a hex
 * value, and a token the swatch of what it is now.
 */
function ColorField({
  label,
  value,
  placeholder,
  invalid,
  picker = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  invalid: boolean;
  picker?: boolean;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const hex = /^#[\da-f]{6}$/i.test(value) ? value : '#000000';

  return (
    <span className="flex items-center gap-2">
      {picker && (
        <input
          type="color"
          aria-label={`${label}, picker`}
          value={hex}
          onChange={(event) => onChange(event.target.value)}
          className="h-control-sm w-9 shrink-0 cursor-pointer rounded-md border border-control bg-surface"
        />
      )}
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Input
        id={id}
        size="sm"
        value={value}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="w-48 font-mono"
      />
    </span>
  );
}

/** The swatch of a token as it is now: set by hand, or what generateColors computed. */
function Swatch({ color }: { color: string | undefined }) {
  return (
    <span
      aria-hidden
      className="size-control-sm shrink-0 rounded-md border border-neutral"
      style={{ background: color ?? 'transparent' }}
    />
  );
}

function AdvancedTokens({
  group,
  onGroupChange,
  seeds,
  light,
  dark,
  measured,
  invalid,
  onSeedChange,
  onTokenChange,
  onReset,
}: {
  group: ColorTokenGroup;
  onGroupChange: (group: ColorTokenGroup) => void;
  seeds: ThemeSeeds;
  light: ThemeColors;
  dark: ThemeColors;
  measured: Measured;
  invalid: ReadonlySet<string>;
  onSeedChange: (seed: keyof ThemeSeeds, value: string) => void;
  onTokenChange: (scheme: Scheme, token: SchemeToken, value: string) => void;
  onReset: () => void;
}) {
  const [coreOnly, setCoreOnly] = useState(false);
  const id = useId();
  const tokens = colorTokens.filter(
    (info) => info.group === group && (!coreOnly || info.level === 'core'),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={group}
          onValueChange={(value) => value && onGroupChange(value as ColorTokenGroup)}
        >
          <TabsList aria-label="Token groups">
            {groups.map((entry) => (
              <TabsTab key={entry.value} value={entry.value}>
                {entry.label}
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-4 text-md text-neutral">
          <span className="flex items-center gap-2">
            <Switch id={`${id}-core`} checked={coreOnly} onCheckedChange={setCoreOnly} />
            <label htmlFor={`${id}-core`}>Core only</label>
          </span>
          <Button size="sm" variant="outline" tone="neutral" onClick={onReset}>
            Clear all
          </Button>
        </div>
      </div>

      <div className="flex flex-col divide-y divide-neutral">
        {tokens.map((info) => (
          <TokenRow
            key={info.name}
            info={info}
            seeds={seeds}
            light={light}
            dark={dark}
            measured={measured}
            invalid={invalid}
            onSeedChange={onSeedChange}
            onTokenChange={onTokenChange}
          />
        ))}
        {tokens.length === 0 && (
          <p className="py-3 text-md text-neutral-subtle">No core tokens in this group.</p>
        )}
      </div>
    </div>
  );
}

function TokenRow({
  info,
  seeds,
  light,
  dark,
  measured,
  invalid,
  onSeedChange,
  onTokenChange,
}: {
  info: ColorTokenInfo<ColorToken>;
  seeds: ThemeSeeds;
  light: ThemeColors;
  dark: ThemeColors;
  measured: Measured;
  invalid: ReadonlySet<string>;
  onSeedChange: (seed: keyof ThemeSeeds, value: string) => void;
  onTokenChange: (scheme: Scheme, token: SchemeToken, value: string) => void;
}) {
  const seed = seedNames[info.name];

  return (
    <div className="grid items-center gap-3 py-3 md:grid-cols-[minmax(0,14rem)_1fr]">
      <div className="flex flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 text-md font-medium text-neutral">
          {info.label}
          <Badge size="sm" tone={info.kind === 'input' ? 'neutral' : 'info'}>
            {info.kind}
          </Badge>
          {info.level === 'semantic' && (
            <Badge size="sm" tone="warning">
              semantic
            </Badge>
          )}
        </span>
        <code className="font-mono text-xs text-neutral-subtle">--{info.name}</code>
        {info.dependsOn.length > 0 && (
          <span className="text-xs text-neutral-subtle">from {info.dependsOn.join(', ')}</span>
        )}
      </div>

      {seed === undefined ? (
        <div className="flex flex-wrap gap-4">
          {(['light', 'dark'] as const).map((scheme) => {
            const token = info.name as SchemeToken;
            const pinned = (scheme === 'light' ? light : dark)[token];

            return (
              <span key={scheme} className="flex items-center gap-2">
                <span className="w-9 text-xs text-neutral-subtle">{scheme}</span>
                <Swatch color={pinned ?? measured[scheme][token]} />
                <ColorField
                  label={`${info.label}, ${scheme}`}
                  value={pinned ?? ''}
                  placeholder={measured[scheme][token] ?? 'computed'}
                  invalid={invalid.has(`${scheme}.${token}`)}
                  onChange={(value) => onTokenChange(scheme, token, value)}
                />
              </span>
            );
          })}
        </div>
      ) : (
        <span className="flex items-center gap-2">
          <span className="w-9 text-xs text-neutral-subtle">both</span>
          <ColorField
            label={info.label}
            picker
            value={seeds[seed] ?? ''}
            placeholder={measured.light[info.name] ?? 'the kit’s'}
            invalid={invalid.has(`seeds.${seed}`)}
            onChange={(value) => onSeedChange(seed, value)}
          />
        </span>
      )}
    </div>
  );
}

/** The weak pairs, as warnings: an app decides whether to block saving, this page doesn't. */
function Contrast({ weak }: { weak: Weak[] }) {
  if (weak.length === 0) {
    return (
      <Alert tone="success">
        <AlertBody>
          <AlertTitle>Every pair holds its contrast, light and dark</AlertTitle>
        </AlertBody>
      </Alert>
    );
  }

  return (
    <Alert tone="warning">
      <AlertBody>
        <AlertTitle>
          {weak.length} weak {weak.length === 1 ? 'pair' : 'pairs'} (APCA Lc, shown, not blocked)
        </AlertTitle>
        <ul className="flex flex-col gap-0.5 text-md">
          {weak.map((pair) => (
            <li key={`${pair.scheme}-${pair.token}-${pair.on}`}>
              {pair.scheme}: <code className="font-mono">{pair.token}</code> on{' '}
              <code className="font-mono">{pair.on}</code>, Lc {Math.abs(pair.lc).toFixed(0)} of{' '}
              {pair.needed}
            </li>
          ))}
        </ul>
      </AlertBody>
    </Alert>
  );
}

function Preview({ label }: { label: string }) {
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
        <Button>Save</Button>
        <Button variant="soft">Preview</Button>
        <Button variant="outline" tone="neutral">
          Export
        </Button>
        <Button tone="danger">Delete</Button>
      </div>
      <Input placeholder="ana@example.com" className="w-60" aria-label="Email" />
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
        <Badge tone="success">Passed</Badge>
        <Badge tone="danger" variant="solid">
          Overdue
        </Badge>
      </div>
      <Alert tone="info">
        <AlertBody>
          <AlertTitle>Two answers wait for review</AlertTitle>
        </AlertBody>
      </Alert>
      <p className="text-md text-neutral-muted">
        Muted text on the surface, <span className="text-neutral-subtle">subtle beside it</span>.
      </p>
    </div>
  );
}
