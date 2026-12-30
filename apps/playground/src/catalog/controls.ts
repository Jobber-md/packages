/*
 * A component page's controls: a prop each, its choices and its value when the page opens. A
 * component's variants come off the theme's lists (`look(themeVariants.button.size)`), so a value
 * added to the kit shows up here without a line of the playground changing.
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

/** One of a few values: a variant's (`tabsVariants.size`), a part's prop, a demo's content. */
export function options<const Value extends string>(
  values: readonly [Value, ...Value[]],
  initial: Value = values[0],
): OptionsControl<Value> {
  return { kind: 'options', options: values, initial };
}

/** What a look's control shows for a part given no variant, whose look has no name. */
const unnamed = 'default';

/** A look by its names in the theme's lists (`themeVariants.button.size`), and the one without a name. */
export function look<const Value extends string>(
  values: readonly Value[],
  initial: Value | typeof unnamed = unnamed,
): OptionsControl<Value | typeof unnamed> {
  return { kind: 'options', options: [unnamed, ...values], initial };
}

/** The value a part is given for a look's control: nothing for the one without a name. */
export function given<Value extends string>(
  value: Value,
): Exclude<Value, typeof unnamed> | undefined {
  return value === unnamed ? undefined : (value as Exclude<Value, typeof unnamed>);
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
