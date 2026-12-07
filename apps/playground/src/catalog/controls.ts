import type { VariantProps } from '@jobber-space/components/utils';

/*
 * A component page's controls: a prop each, its choices and its value when the page opens.
 * The variants come off the component's recipe (`@jobber-space/components/<component>/styles`),
 * so a variant added to the kit shows up here without a line of the playground changing.
 */

/** One of a few values. */
export interface OptionsControl<Value extends string = string> {
  kind: 'options';
  options: readonly Value[];
  initial: Value;
}

export interface BooleanControl {
  kind: 'boolean';
  initial: boolean;
}

export interface TextControl {
  kind: 'text';
  initial: string;
}

export type Control = OptionsControl | BooleanControl | TextControl;

export type Controls = Record<string, Control>;

type ValueOf<C> =
  C extends OptionsControl<infer Value> ? Value : C extends BooleanControl ? boolean : string;

/** A control's value: an option's or a text's string, or a boolean. */
export type ControlValue = string | boolean;

/** The values a story renders with, a key per control. */
export type ControlValues<C extends Controls> = { [Key in keyof C]: ValueOf<C[Key]> };

/** What `tv()` returns: a function of the variants, which also carries them. */
type Recipe = ((props?: never) => unknown) & {
  variants: unknown;
  defaultVariants: unknown;
};

type VariantKey<R extends Recipe> = Extract<keyof VariantProps<R>, string>;

// A variant of `true` and `false` is a switch; any other is a choice of its keys.
type VariantControl<Value> = [NonNullable<Value>] extends [boolean]
  ? BooleanControl
  : OptionsControl<Extract<NonNullable<Value>, string>>;

type VariantControls<R extends Recipe, Key extends VariantKey<R>> = {
  [K in Key]: VariantControl<VariantProps<R>[K]>;
};

const booleanKeys = new Set(['true', 'false']);

/**
 * The controls of a recipe's variants, `keys` the ones the component takes as props: their
 * values from `variants`, the first one from `defaultVariants` (or the first value, for a
 * variant without a default: a control always passes its prop).
 *
 *   controls: { ...variantsOf(buttonStyles, ['variant', 'tone', 'size']), disabled: boolean(false) }
 */
export function variantsOf<R extends Recipe, const Key extends VariantKey<R>>(
  recipe: R,
  keys: readonly Key[],
): VariantControls<R, Key> {
  const variants = recipe.variants as Record<string, Record<string, unknown>>;
  const defaults = recipe.defaultVariants as Record<string, ControlValue | undefined>;

  const entries = keys.map((key): [string, Control] => {
    const values = Object.keys(variants[key] ?? {});
    const initial = defaults[key];

    if (values.length > 0 && values.every((value) => booleanKeys.has(value))) {
      return [key, { kind: 'boolean', initial: initial === true || initial === 'true' }];
    }

    return [
      key,
      {
        kind: 'options',
        options: values,
        initial: initial === undefined ? (values[0] ?? '') : String(initial),
      },
    ];
  });

  return Object.fromEntries(entries) as VariantControls<R, Key>;
}

/** A choice that isn't a variant of the recipe: a part's prop, a demo's content. */
export function options<const Value extends string>(
  values: readonly [Value, ...Value[]],
  initial: Value = values[0],
): OptionsControl<Value> {
  return { kind: 'options', options: values, initial };
}

export function boolean(initial = false): BooleanControl {
  return { kind: 'boolean', initial };
}

export function text(initial: string): TextControl {
  return { kind: 'text', initial };
}

export function initialValues<C extends Controls>(controls: C): ControlValues<C> {
  return Object.fromEntries(
    Object.entries(controls).map(([key, control]) => [key, control.initial]),
  ) as ControlValues<C>;
}

/**
 * The values in the address (`?variant=outline&tone=danger`), so a link opens the same
 * component: a value the control doesn't have falls back to its first one.
 */
export function valuesFromParams<C extends Controls>(
  controls: C,
  params: URLSearchParams,
): ControlValues<C> {
  const values: Record<string, ControlValue | undefined> = {};

  for (const [key, control] of Object.entries(controls)) {
    const param = params.get(key);

    if (param === null) {
      values[key] = control.initial;
    } else if (control.kind === 'boolean') {
      values[key] = param === 'true';
    } else if (control.kind === 'text') {
      values[key] = param;
    } else {
      values[key] = control.options.includes(param) ? param : control.initial;
    }
  }

  return values as ControlValues<C>;
}

/** The address's query for the values: only those that differ from the first ones. */
export function paramsFromValues(
  controls: Controls,
  values: Record<string, ControlValue | undefined>,
): string {
  const params = new URLSearchParams();

  for (const [key, control] of Object.entries(controls)) {
    const value = values[key];

    if (value !== control.initial && value !== undefined) {
      params.set(key, String(value));
    }
  }

  return params.toString();
}

/**
 * JSX attributes for the code line: ` variant="outline" disabled`, the values that differ
 * from the first ones, `names` renaming a control to the prop it is on a part.
 */
export function attributes(
  controls: Controls,
  values: Record<string, ControlValue | undefined>,
  keys: readonly string[],
  names: Record<string, string> = {},
): string {
  return keys
    .map((key) => {
      const value = values[key];
      const name = names[key] ?? key;

      if (value === controls[key]?.initial || value === undefined) {
        return '';
      }

      if (value === true) {
        return ` ${name}`;
      }

      if (value === false) {
        return ` ${name}={false}`;
      }

      return ` ${name}="${String(value)}"`;
    })
    .join('');
}
