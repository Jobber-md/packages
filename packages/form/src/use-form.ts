'use client';

import type { StandardSchemaV1 } from '@standard-schema/spec';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode, SubmitEvent } from 'react';
import { flushSync } from 'react-dom';

import { focusFirstInvalid } from './focus.js';
import { isPlainObject, read, same } from './values.js';

/*
 * A form on its schema (any Standard Schema; zod's are), without a form library, and without
 * a translator: an issue's message is already its text in the page's language,
 * written so by the schema's m() as it checks, and a refusal is a problem (RFC 9457) whose
 * `detail` and `fields` the server wrote so, an API's or a Server Action's.
 * The whole schema is checked on every change, so rules across fields stay current: from the
 * first submit on by default (`validate: 'submit'`), or from the start, a field showing its
 * errors once the person has changed it (`'change'`) or left it (`'blur'`). The server's
 * refusals stay on their field until it changes, as does what a check of the app's own refuses
 * (`form.refuse`).
 *
 * The state is a store outside React, and the form object is the same for the form's life:
 * a field subscribes to its own path through `form.field(path)` and `useField`, a part that
 * shows the form's state reads it with `useFormStore(form, select)`, so a key re-renders that
 * field only, and a submit the readers of `pending` only. The README shows the calls.
 */

type Input<Schema extends StandardSchemaV1> = StandardSchemaV1.InferInput<Schema>;
type Output<Schema extends StandardSchemaV1> = StandardSchemaV1.InferOutput<Schema>;

/** What a path stops at. */
type Scalar = string | number | boolean | bigint | null | undefined | Date;

/**
 * The dotted paths of a form's values: `name`, `names.ro`. An array is a path of its own
 * (taken whole: an audience's rules, a list to add to), and an array of objects goes on
 * into its items by index: `levels.0.ro`.
 */
export type Path<T> = T extends Scalar
  ? never
  : T extends readonly (infer Item)[]
    ? Item extends Scalar
      ? never
      : `${number}` | `${number}.${Path<Item>}`
    : {
        [K in keyof T & string]: T[K] extends Scalar ? K : K | `${K}.${Path<T[K]>}`;
      }[keyof T & string];

/** One step of a path: a key of an object, an index of an array. */
type Step<T, K extends string> = T extends readonly (infer Item)[]
  ? K extends `${number}`
    ? Item
    : never
  : K extends keyof T
    ? T[K]
    : never;

/** The value at a path. */
export type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? PathValue<Step<T, K>, Rest>
  : Step<T, P>;

/** A field's error as the form keeps it: its text in the page's language. */
export interface Issue {
  message: string;
}

/** A control's own refusal, with the control it is of: it moves with a list's row, to another path. */
interface ControlIssue extends Issue {
  owner?: object | undefined;
}

/**
 * What onSubmit returns: an API client's or a Server Action's result as it is, or nothing.
 * Refused, its `error` is a problem: its `fields` show under their fields by dotted path, a
 * field that isn't on the screen yet (another tab) showing its own once it is, and the problem
 * goes to `onError` whenever one of them isn't on the screen now.
 */
export type SubmitResult = { ok: true } | { ok: false; error: SubmitError };

/**
 * What the form reads of a problem (RFC 9457): `detail`, what to tell the person, and `fields`,
 * the fields' own texts by dotted path. `@jobber-space/api`'s `Problem` is one, so its client's
 * result goes to the form as it is.
 */
export interface SubmitError {
  readonly detail: string;
  readonly fields?: Readonly<Record<string, readonly string[]>> | undefined;
}

/**
 * What a field gets from its form (`useField`, `<form.Field>`): the name, the value, its
 * errors in the page's language (none: valid, or not checked yet; the form decides when they
 * show), where it stands, and the person's change and leaving it.
 */
export interface FieldBinding<Value> {
  name: string;
  value: Value;
  errors: readonly string[];
  /** The person has left the field (or a field under its path) since the form started or was reset. */
  touched: boolean;
  /** The value differs from the starting point: the defaults, or the last `reset(values)`. */
  dirty: boolean;
  /** The person's change: it runs the form's `onFieldChange` listener of this path. */
  onValueChange: (value: Value) => void;
  /** The person has left the field: its control's blur, or focus leaving the whole field. */
  onBlur: () => void;
}

/** What onSubmit may do to its own form: take what was saved, drop a password once it has done its job. */
export interface FormActions<Values> {
  setValue: <P extends Path<Values>>(path: P, next: PathValue<Values, P>) => void;
  reset: (next?: Values) => void;
  /**
   * `values` went through: they are the new starting point, and what the person changed while
   * the submit was on its way stays in its field, still to save. Told by the form's own keys:
   * a nested object changed in one place stays whole. Outside a submit, `reset(values)`.
   */
  saved: (values: Values) => void;
  /**
   * A field refused outside a submit, by a check of its own (a promo code, a name already
   * taken): the text shows under the field at once, as a server's refusal does, until the value
   * changes, the form is reset or a submit is answered. It doesn't hold the submit, the server
   * decides there; `undefined` takes it away. An answer may come after the person has typed on:
   * compare the value checked with `form.getValues()` first.
   */
  refuse: (path: Path<Values>, text: string | undefined) => void;
}

/**
 * What runs when the person changes a field, by the path the field writes: a choice that
 * clears another, `{ flow: (flow, form) => form.setValue('language', null) }`. Not on
 * `setValue` or `reset`, so a listener that sets a value can't set itself off, and going
 * back to the defaults clears nothing.
 */
export type FieldListeners<Values> = {
  [P in Path<Values>]?: (value: PathValue<Values, P>, form: FormActions<Values>) => void;
};

interface FormState {
  values: unknown;
  initial: unknown;
  attempted: boolean;
  /** The paths checked as a submit would, by `form.check`: these and those under them show their errors. */
  tried: Record<string, true>;
  issues: Record<string, readonly Issue[]>;
  refusals: Record<string, readonly Issue[]>;
  /** The last submit's refusal, when its fields on the screen don't say all of it. */
  problem: SubmitError | null;
  /**
   * What a control refuses itself, by path: text it can't read as a value (a date typed
   * half), which leaves the value as it was. Shown at once, and the form won't submit.
   */
  controls: Record<string, ControlIssue>;
  /** The paths the person has left since the form started or was reset. */
  touched: Record<string, true>;
  /** The paths the person has changed since the form started or was reset. */
  edited: Record<string, true>;
  /** How many resets left the value of a path as it was: see `useControlResets`. */
  resets: Record<string, number>;
  /** The keys of a list's rows by the list's path, once its rows have been arranged: see `rowKeys`. */
  rows: Record<string, readonly string[]>;
  pending: boolean;
}

/** What `useFormStore(form, select)` reads: the form's values and where it stands. */
export interface FormView<Values, Problem extends SubmitError = SubmitError> {
  readonly values: Values;
  /** A submit is on its way: the button waits. */
  readonly pending: boolean;
  /** The values differ from the starting point (the defaults, or the last `reset(values)`). */
  readonly changed: boolean;
  /** A submit was tried: every field shows its errors since. */
  readonly attempted: boolean;
  /**
   * The schema takes the values, no control holds text it refused and the server refused
   * nothing still standing, whether the errors show yet or not: a summary of what's left. Not a
   * submit button's `disabled`: the submit is what tells the person what's wrong. A `problem`
   * doesn't count: no change of a value would take it away.
   */
  readonly valid: boolean;
  /**
   * The last submit's refusal, to show in the form (`problem.detail` by the button): the problem
   * `onError` gets, at the same times, so `null` when the fields on the screen say it all. It
   * stays while the person types, until the next submit, a `reset` or a `saved`.
   */
  readonly problem: Problem | null;
}

/** The store a form's fields read and write, untyped: FieldRef carries the type. */
interface FormCore {
  get: () => FormState;
  subscribe: (listener: () => void) => () => void;
  setValue: (path: string, next: unknown) => void;
  /** The person's change, from a field: `setValue`, then the form's listener of the path. */
  change: (path: string, next: unknown) => void;
  /** The person has left the field of this path. */
  blur: (path: string) => void;
  /**
   * The person's change of a list's rows: `order` gives the rows' keys as they stand from now
   * on, a key it leaves out is a row removed, and `added` is a new row's value by its key.
   */
  arrange: (
    path: string,
    order: (keys: readonly string[]) => readonly string[],
    added?: { readonly key: string; readonly value: unknown },
  ) => void;
  /** A key no row of the form has had. */
  newKey: () => string;
  /** What a check outside a submit refuses at this path, or `undefined`: `FormActions.refuse`. */
  refuse: (path: string, text: string | undefined) => void;
  /** Whether the schema and the controls take what is at this path, whether it shows yet or not. */
  takes: (path: string) => boolean;
  /** The control's own refusal at this path, or `undefined` once it takes what was typed. */
  setControlIssue: (path: string, issue: Issue | undefined, owner?: object) => void;
  /** Drops a control's refusals but the one at `path`: it has left the others, or, with none, the screen. */
  leaveControl: (owner: object, path?: string) => void;
  /** A field of this path is on the screen until the returned call: it can show an error. */
  show: (path: string) => () => void;
  /** Whether the schema's errors of a path show now, as the form's `validate` says. */
  shows: (state: FormState, path: string) => boolean;
}

/**
 * A path of a form, typed by its value: what a field takes, from `form.field('email')`.
 * Invariant in `Value`, so a text field can't take a select's narrower value.
 */
export interface FieldRef<Value> {
  readonly path: string;
  readonly core: FormCore;
  readonly '~value'?: (value: Value) => Value;
}

/**
 * What lets a field take a ref wider than what it writes, and only then: a field reads any
 * value of its path, `null` and `undefined` as empty, but writes only `Written`, which the
 * path's value must take. A text field's `field: FieldRef<V> & Writes<V, string>` takes
 * `FieldRef<string | null>`, and not a select's `FieldRef<'a' | 'b'>`.
 */
export type Writes<Value, Written> = [Written] extends [Value]
  ? unknown
  : { readonly '~writes': Written };

/* The refs subField makes, one per path of a form, so a group's fields get the same ref each render. */
const subRefs = new WeakMap<FormCore, Map<string, FieldRef<unknown>>>();

/**
 * A path under a field's, typed by its value, for a group of fields that takes one field of
 * the form: `subField(field, 'start')` is `hours.start` of `form.field('hours')`, and
 * `subField(field, 0)` the first item of a list. The same ref every time, as `form.field`'s.
 *
 * ```tsx
 * function HoursFields({ field }: { field: FieldRef<Hours> }) {
 *   return (
 *     <>
 *       <TextField field={subField(field, 'start')} label="Opens" />
 *       <TextField field={subField(field, 'end')} label="Closes" />
 *     </>
 *   );
 * }
 *
 * <HoursFields field={form.field('hours')} />
 * ```
 */
export function subField<Value, Key extends keyof Value & (string | number)>(
  field: FieldRef<Value>,
  key: Key,
): FieldRef<Value[Key]> {
  const path = `${field.path}.${String(key)}`;
  let refs = subRefs.get(field.core);

  if (!refs) {
    refs = new Map();
    subRefs.set(field.core, refs);
  }

  let ref = refs.get(path);

  if (!ref) {
    ref = { path, core: field.core };
    refs.set(path, ref);
  }

  return ref as FieldRef<Value[Key]>;
}

/**
 * A ref per key of a group's values: what a group of fields takes when it may stand under
 * different paths in different forms, or over a path that holds more than it edits.
 * Each ref stays invariant in its own value, so a group still can't take a narrower one.
 */
export type FieldRefs<Values> = { readonly [Key in keyof Values]: FieldRef<Values[Key]> };

/**
 * The refs of some keys under a field's path, for a group that takes `FieldRefs`:
 * `subFields(form.field('window'), ['days', 'from', 'to'])` gives a working-hours group the
 * three it edits, though `window` also holds a `timeZone` it doesn't. Each is `subField`'s,
 * the same ref every time. A group whose keys live under different paths takes a map written
 * out instead: `{ days: form.field('days'), from: form.field('opens.at'), … }`.
 *
 * ```tsx
 * function HoursFields({ fields }: { fields: FieldRefs<Hours> }) {
 *   return (
 *     <>
 *       <TextField field={fields.from} label="Opens" />
 *       <TextField field={fields.to} label="Closes" />
 *     </>
 *   );
 * }
 *
 * <HoursFields fields={subFields(form.field('window'), ['days', 'from', 'to'])} />
 * ```
 */
export function subFields<Value, const Key extends keyof Value & (string | number)>(
  field: FieldRef<Value>,
  keys: readonly Key[],
): FieldRefs<Pick<Value, Key>> {
  // fromEntries types its keys as any string: the keys given are the group's.
  return Object.fromEntries(keys.map((key) => [key, subField(field, key)])) as unknown as FieldRefs<
    Pick<Value, Key>
  >;
}

/**
 * Whether a path, one under it or one over it is in a set of paths: a group's error shows
 * once one of its fields is left, and a field's once its group is written whole.
 */
function related(paths: Record<string, true>, path: string) {
  return Object.keys(paths).some(
    (key) => key === path || key.startsWith(`${path}.`) || path.startsWith(`${key}.`),
  );
}

/** Whether a path is this one, or under it. */
function within(path: string, group: string) {
  return path === group || path.startsWith(`${group}.`);
}

/** Whether a path, or one under it, is in a set of paths: a group of fields is touched by any of its own. */
function marked(paths: Record<string, true>, path: string) {
  return paths[path] === true || Object.keys(paths).some((key) => key.startsWith(`${path}.`));
}

/** The values with `next` at `path`, copied along the way: an array stays an array. */
function write(values: unknown, path: string, next: unknown): unknown {
  const [key, ...rest] = path.split('.') as [string, ...string[]];
  const at = (current: unknown) => (rest.length ? write(current, rest.join('.'), next) : next);

  if (Array.isArray(values)) {
    const copy = [...values];
    const index = Number(key);

    copy[index] = at(values[index]);

    return copy;
  }

  const current = values as Record<string, unknown>;

  return { ...current, [key]: at(current[key]) };
}

/**
 * The keys of a list's rows: its rows' places until the rows are arranged, then those the form
 * keeps, so a row keeps its key wherever it goes.
 */
function rowKeys(state: FormState, path: string): readonly string[] {
  const kept = state.rows[path];

  if (kept) {
    return kept;
  }

  const list = read(state.values, path);

  return Array.isArray(list) ? list.map((_, index) => String(index)) : [];
}

/** What is kept by path, a list's rows gone to their new places: a row with none is removed. */
function moveRows<Kept>(
  byPath: Record<string, Kept>,
  list: string,
  places: ReadonlyMap<string, number>,
): Record<string, Kept> {
  const prefix = `${list}.`;

  return Object.fromEntries(
    Object.entries(byPath).flatMap(([path, kept]) => {
      if (!path.startsWith(prefix)) {
        return [[path, kept]];
      }

      const [row = '', ...rest] = path.slice(prefix.length).split('.');
      const place = places.get(row);

      return place === undefined ? [] : [[[list, place, ...rest].join('.'), kept]];
    }),
  );
}

/** Every issue of each path, in the schema's order. */
function issuesByPath(issues: readonly StandardSchemaV1.Issue[] | undefined) {
  const byPath: Record<string, Issue[]> = {};

  for (const issue of issues ?? []) {
    const path = (issue.path ?? []).map((segment) =>
      String(typeof segment === 'object' ? segment.key : segment),
    );

    (byPath[path.join('.')] ??= []).push(issue);
  }

  return byPath;
}

function validate<Schema extends StandardSchemaV1>(schema: Schema, values: unknown) {
  const result = schema['~standard'].validate(values);

  if (result instanceof Promise) {
    throw new TypeError('useForm checks synchronously: the schema returned a promise.');
  }

  return result as StandardSchemaV1.Result<Output<Schema>>;
}

/**
 * The same items, or the same fields: what a selector picks, `values.names`, a field's
 * errors or `{ names, levels }`, is a new array or object on each change, and must count as
 * the same while what it holds is.
 */
function shallowEqual(a: unknown, b: unknown) {
  if (Object.is(a, b)) {
    return true;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => Object.is(item, b[index]));
  }

  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);

    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => Object.hasOwn(b, key) && Object.is(a[key], b[key]))
    );
  }

  return false;
}

/**
 * A slice of a form's state, re-rendering its reader only when it changes. Everything a
 * render shows comes through here: the React Compiler memoizes a plain `get()` in a render.
 */
function useFormState<Selected>(core: FormCore, select: (state: FormState) => Selected): Selected {
  const last = useRef<{ value: Selected } | null>(null);
  const snapshot = () => {
    const next = select(core.get());

    if (last.current && shallowEqual(last.current.value, next)) {
      return last.current.value;
    }

    last.current = { value: next };

    return next;
  };

  return useSyncExternalStore(core.subscribe, snapshot, snapshot);
}

/** A field's value; a part of the form that shows one reads it with `useFormStore`. */
function useFieldValue<Value>(field: FieldRef<Value>): Value {
  return useFormState(field.core, (state) => read(state.values, field.path)) as Value;
}

/**
 * A path's errors to show, and the path counted as on the screen: the server's refusals, else
 * the control's own, else the schema's. Every change checks the schema into new issues, and the
 * same texts are the same errors (shallowEqual).
 */
function useFieldErrors<Value>({ path, core }: FieldRef<Value>): readonly string[] {
  useEffect(() => core.show(path), [core, path]);

  return useFormState(core, (state): readonly string[] => {
    const refused = state.refusals[path];
    const control = state.controls[path];

    if (refused?.length) {
      return refused.map((issue) => issue.message);
    }

    if (control) {
      return [control.message];
    }

    return core.shows(state, path) ? (state.issues[path] ?? []).map((issue) => issue.message) : [];
  });
}

/** A field's state and its change: the one hook a field calls, as RHF's useController. */
export function useField<Value>(field: FieldRef<Value>): FieldBinding<Value> {
  const { path, core } = field;
  const value = useFieldValue(field);
  const errors = useFieldErrors(field);
  const touched = useFormState(core, (state) => marked(state.touched, path));
  const dirty = useFormState(
    core,
    (state) => !same(read(state.values, path), read(state.initial, path)),
  );

  return {
    name: path,
    value,
    errors,
    touched,
    dirty,
    onValueChange: (next) => core.change(path, next),
    onBlur: () => core.blur(path),
  };
}

/** The value of one row of a list's path. */
type RowValue<List> = NonNullable<List> extends readonly (infer Item)[] ? Item : never;

/** One row of a list: `key` is React's, the same wherever the row goes, and `field` its value's. */
export interface FieldListRow<Item> {
  readonly key: string;
  readonly field: FieldRef<Item>;
}

/** A list of the form and what the person does with its rows, each by its `key`. */
export interface FieldList<Item> {
  readonly rows: readonly FieldListRow<Item>[];
  /** The list's own errors ("Add a guest."), not its rows', which show under their fields. */
  readonly errors: readonly string[];
  /** A new row at the end. */
  append: (value: Item) => void;
  /** A new row at a place: `insert(0, value)` puts it first. */
  insert: (index: number, value: Item) => void;
  remove: (key: string) => void;
  /** The row goes to a place, counted among the rest: `move(row.key, index - 1)` is one up. */
  move: (key: string, index: number) => void;
  /** The rows in the order of these keys, as a `SortableList` gives them. */
  reorder: (keys: readonly string[]) => void;
}

/**
 * The rows of a list the person adds to, removes from and puts in order: a path that holds an
 * array, of objects or of plain values, `null` and unset read as an empty one. A row's key stays
 * with it, and so does all the form knows of its fields: the server's refusal, a date typed half,
 * whether it was left. A list written whole by `setValue` keeps them by place.
 *
 * Each call is the person's change of the list: it runs the `onFieldChange` listener of its path.
 * The caller renders again when the rows change, not when their fields do; a row that shows one of
 * its values reads it with `useField(subField(row.field, 'kind'))`, in a component of its own.
 *
 * ```tsx
 * const guests = useFieldList(form.field('guests'));
 *
 * {guests.rows.map((row) => (
 *   <div key={row.key}>
 *     <TextField field={subField(row.field, 'name')} label="Name" />
 *     <Button onClick={() => guests.remove(row.key)}>Remove</Button>
 *   </div>
 * ))}
 * <FieldErrors errors={guests.errors} />
 * <Button onClick={() => guests.append({ name: '' })}>Add a guest</Button>
 * ```
 */
export function useFieldList<List extends readonly unknown[] | null | undefined>(
  field: FieldRef<List>,
): FieldList<RowValue<List>> {
  type Item = RowValue<List>;

  const { path, core } = field;
  const keys = useFormState(core, (state) => rowKeys(state, path));
  const errors = useFieldErrors(field);

  const insert = (index: number, value: Item) => {
    const key = core.newKey();

    core.arrange(path, (now) => now.toSpliced(index, 0, key), { key, value });
  };

  return {
    // A list's path takes an index as a key; a generic one hides that from TypeScript.
    rows: keys.map((key, index) => ({
      key,
      field: subField(field as unknown as FieldRef<Item[]>, index) as FieldRef<Item>,
    })),
    errors,
    append: (value) => insert(Infinity, value),
    insert,
    remove: (key) => core.arrange(path, (now) => now.filter((other) => other !== key)),
    move: (key, index) =>
      core.arrange(path, (now) =>
        now.includes(key)
          ? now.filter((other) => other !== key).toSpliced(Math.max(index, 0), 0, key)
          : now,
      ),
    // A row the order doesn't name (added since it was taken) isn't lost: it goes to the end.
    reorder: (order) =>
      core.arrange(path, (now) => [
        ...new Set([...order.filter((key) => now.includes(key)), ...now]),
      ]),
  };
}

/**
 * A control's own refusal at a field's path, for text it can't read as a value (a date
 * typed half, which leaves the value as it was): `undefined` once it takes what was typed.
 * It shows as the field's error at once and holds the submit. A field whose control can
 * refuse calls it beside `useField` and hands the change to its control:
 * `onErrorChange={…useControlIssue(field)…}`. The refusal goes when the field does.
 */
export function useControlIssue<Value>(field: FieldRef<Value>): (issue: Issue | undefined) => void {
  const { path, core } = field;
  const [owner] = useState(() => ({}));

  // By its control, not by its path: a list's row moves with what is refused in it, and the path
  // it leaves may already be another row's.
  useEffect(() => core.leaveControl(owner, path), [core, owner, path]);
  useEffect(() => () => core.leaveControl(owner), [core, owner]);

  return (issue) => core.setControlIssue(path, issue, owner);
}

/**
 * Whether a control's own refusal stands at a field's path: a field that shows what its
 * control holds, not the value kept, while it refuses (a number erased over a path that
 * must have one). A reset drops the refusal, and the field shows the value again.
 */
export function useControlRefused<Value>(field: FieldRef<Value>): boolean {
  return useFormState(field.core, (state) => state.controls[field.path] !== undefined);
}

/**
 * A number that a reset changes when it leaves the field's value as it was: a control hears
 * nothing of such a reset, and keeps what it holds beside the value (a day typed half, a time
 * typed before any day). As the control's `key` it makes a new one, with nothing typed in it.
 * A save is no reset, so the focus stays in a control it finds there.
 */
export function useControlResets<Value>(field: FieldRef<Value>): number {
  return useFormState(field.core, (state) => state.resets[field.path] ?? 0);
}

/** What useForm takes besides the schema. */
export interface FormOptions<Schema extends StandardSchemaV1, Result extends SubmitResult> {
  defaults: Input<Schema>;
  /** Runs on valid values; returns the action's result, or nothing. */
  onSubmit: (values: Output<Schema>, form: FormActions<Input<Schema>>) => Promise<Result | void>;
  /**
   * The result was `ok`: close the dialog, say it's saved, refresh. `values` are the checked
   * values `onSubmit` got, so a message can name what was saved.
   */
  onSuccess?: (
    result: Extract<Result, { ok: true }>,
    values: Output<Schema>,
  ) => void | Promise<void>;
  /**
   * The refusal's problem, when one of its fields isn't on the screen:
   * `toast.error(problem.detail)`, typed as the result's own (an API's codes). `hidden` are
   * the form's paths it refused that no field shows now (a closed section, another tab), to
   * open where they are; each field shows its own once it's on the screen. Empty when the
   * refusal names no field of the form.
   */
  onError?: (problem: Extract<Result, { ok: false }>['error'], hidden: readonly string[]) => void;
  /**
   * What onSubmit's throw means, for an API client that throws on a refusal:
   * `(error) => (error instanceof ApiError ? error.result : undefined)`. Its result goes on
   * as onSubmit's would; nothing lets the error through, as without this option.
   */
  onThrow?: (error: unknown) => Result | void;
  /**
   * The form's field for a path of the request, when the request isn't shaped as the form
   * (`fileId` → `file`, `texts.ro.title` → `title`); `undefined` leaves it out.
   */
  fieldPath?: (path: string) => string | undefined;
  /**
   * What runs when the person changes a field, by its path; see `FieldListeners`. Not a
   * source of the schema's type (NoInfer), so a listener's arguments are typed by the schema.
   */
  onFieldChange?: NoInfer<FieldListeners<Input<Schema>>>;
  /**
   * What is refused of the defaults before the form is on the page, by path: a code from the
   * address the page has checked. Each shows from the first render, the server's too, as
   * `form.refuse` would show it. Read once.
   */
  refusals?: NoInfer<{ readonly [P in Path<Input<Schema>>]?: string | undefined }>;
  /**
   * When a field's errors show, read once: `'submit'` (the default) checks nothing until
   * the first submit; `'change'` from the start, under a field the person has changed;
   * `'blur'` from the start, under a field the person has left. After a submit, every
   * field shows its own, and each change checks the whole schema again.
   */
  validate?: 'change' | 'blur' | 'submit';
}

/** The form's own key a path starts with: `texts` of `texts.ro.title`. */
const rootOf = (path: string) => path.split('.', 1)[0] ?? path;

/** The form: made once, outside any render, and the same object for the form's life. */
function createForm<Schema extends StandardSchemaV1, Result extends SubmitResult>(
  schema: Schema,
  id: string,
  options: FormOptions<Schema, Result>,
) {
  const { defaults, validate: mode = 'submit' } = options;
  type Values = Input<Schema>;
  type Problem = Extract<Result, { ok: false }>['error'];
  /** The schema checks from the start, not from the first submit. */
  const live = mode !== 'submit';
  /** The schema's issues of these values, when the form checks them now. */
  const check = (values: unknown, attempted: boolean) =>
    attempted || live ? issuesByPath(validate(schema, values).issues) : {};

  const refused: Record<string, readonly Issue[]> = {};

  for (const [path, text] of Object.entries<string | undefined>(options.refusals ?? {})) {
    if (text !== undefined) {
      refused[path] = [{ message: text }];
    }
  }

  let state: FormState = {
    values: defaults,
    initial: defaults,
    attempted: false,
    tried: {},
    issues: check(defaults, false),
    refusals: refused,
    problem: null,
    controls: {},
    touched: {},
    edited: {},
    resets: {},
    rows: {},
    pending: false,
  };

  const listeners = new Set<() => void>();
  /** A listener of `onFieldChange`, untyped: the path it's called for is a string here. */
  type Listener = (value: unknown, form: FormActions<Values>) => void;
  const refs = new Map<string, FieldRef<unknown>>();
  /** How many fields show each path now: one may be in a tab, or shown twice. */
  const shown = new Map<string, number>();
  const element: { current: HTMLFormElement | null } = { current: null };
  /** The newest options (onSubmit, onSuccess…), whatever render the submit happens after. */
  let handlers = options;
  /** The values the submit on its way took, to tell what was changed since. */
  let sent: Record<string, unknown> | undefined;
  let keysMade = 0;
  // Never a place, which is a row's key until the rows are arranged.
  const newKey = () => `new-${++keysMade}`;

  const set = (next: Partial<FormState>) => {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  };

  /** The kept keys of the lists in `values`: a longer one gets new keys, a shorter one loses its last. */
  const fitRows = (values: unknown, rows = state.rows) =>
    Object.fromEntries(
      Object.entries(rows).flatMap(([path, keys]) => {
        const list = read(values, path);

        if (!Array.isArray(list)) {
          return [];
        }

        return [
          [path, list.length === keys.length ? keys : list.map((_, at) => keys[at] ?? newKey())],
        ];
      }),
    );

  /** The issues of new values, when the form checks them now. */
  const checked = (values: unknown) =>
    (state.attempted || live || Object.keys(state.tried).length > 0) && {
      issues: check(values, true),
    };

  /** The listener of `onFieldChange` for a path the person has changed. */
  const heard = (path: string, next: unknown) => {
    const listener = (handlers.onFieldChange as Record<string, Listener> | undefined)?.[path];

    listener?.(next, actions);
  };

  /**
   * The schema's issues of a state: its own once the form checks them; before, the schema checks
   * the values here, when they are asked for.
   */
  const issuesOf = (current: FormState) =>
    current.attempted || live ? current.issues : check(current.values, true);

  const core: FormCore = {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    setValue(path, next) {
      const values = write(state.values, path, next);

      // A group or a list written whole takes the refusals under it too, where a value changed.
      const refusals = Object.fromEntries(
        Object.entries(state.refusals).filter(
          ([at]) =>
            at !== path &&
            !(at.startsWith(`${path}.`) && !same(read(values, at), read(state.values, at))),
        ),
      );

      set({ values, refusals, rows: fitRows(values), ...checked(values) });
    },
    change(path, next) {
      if (!state.edited[path]) {
        set({ edited: { ...state.edited, [path]: true } });
      }

      core.setValue(path, next);
      heard(path, next);
    },
    newKey,
    arrange(path, order, added) {
      const keys = rowKeys(state, path);
      const next = order(keys);

      if (shallowEqual(keys, next)) {
        return;
      }

      const list = (read(state.values, path) ?? []) as readonly unknown[];
      const was = new Map(keys.map((key, index) => [key, index]));
      const places = new Map<string, number>();

      const items = next.map((key, index) => {
        const from = was.get(key);

        if (from === undefined) {
          return added?.value;
        }

        places.set(String(from), index);

        return list[from];
      });

      const values = write(state.values, path, items);
      const { [path]: _cleared, ...refusals } = moveRows(state.refusals, path, places);

      // The list itself is changed and left, by a path of its own under it: a new row's fields,
      // which the person hasn't seen yet, aren't.
      const own = { [`${path}.length`]: true } as const;

      set({
        values,
        refusals,
        controls: moveRows(state.controls, path, places),
        touched: { ...moveRows(state.touched, path, places), ...own },
        edited: { ...moveRows(state.edited, path, places), ...own },
        tried: moveRows(state.tried, path, places),
        resets: moveRows(state.resets, path, places),
        rows: { ...moveRows(state.rows, path, places), [path]: next },
        ...checked(values),
      });
      heard(path, items);
    },
    blur(path) {
      if (!state.touched[path]) {
        set({ touched: { ...state.touched, [path]: true } });
      }
    },
    refuse(path, text) {
      const { [path]: _last, ...refusals } = state.refusals;

      set({
        refusals: text === undefined ? refusals : { ...refusals, [path]: [{ message: text }] },
      });
    },
    takes: (path) =>
      ![...Object.keys(issuesOf(state)), ...Object.keys(state.controls)].some(
        (at) => at === path || at.startsWith(`${path}.`),
      ),
    setControlIssue(path, issue, owner) {
      const current = state.controls[path];

      // The same refusal again changes nothing.
      if (current?.message === issue?.message && (!issue || current?.owner === owner)) {
        return;
      }

      const { [path]: _taken, ...controls } = state.controls;

      set({ controls: issue ? { ...controls, [path]: { ...issue, owner } } : controls });
    },
    leaveControl(owner, path) {
      const all = Object.entries(state.controls);
      const kept = all.filter(([at, issue]) => issue.owner !== owner || at === path);

      if (kept.length < all.length) {
        set({ controls: Object.fromEntries(kept) });
      }
    },
    show(path) {
      shown.set(path, (shown.get(path) ?? 0) + 1);

      return () => {
        const left = (shown.get(path) ?? 1) - 1;

        if (left > 0) {
          shown.set(path, left);
        } else {
          shown.delete(path);
        }
      };
    },
    shows(current, path) {
      if (current.attempted || Object.keys(current.tried).some((group) => within(path, group))) {
        return true;
      }

      return (
        mode !== 'submit' && related(mode === 'change' ? current.edited : current.touched, path)
      );
    },
  };

  /** `next` as the starting point, unchecked, with nothing of what was done over the last one. */
  const startFrom = (next: Values, { resets, rows }: Pick<FormState, 'resets' | 'rows'>) =>
    set({
      values: next,
      initial: next,
      attempted: false,
      tried: {},
      issues: check(next, false),
      refusals: {},
      problem: null,
      controls: {},
      touched: {},
      edited: {},
      resets,
      rows,
    });

  const actions: FormActions<Values> = {
    setValue: (path, next) => core.setValue(path, next),
    /**
     * `next` as the new starting point (what was just saved), unchecked again; without it,
     * back to the starting point: the defaults, or the last `next`.
     */
    reset(next = state.initial as Values) {
      const resets = { ...state.resets };

      for (const path of [...refs.keys(), ...(subRefs.get(core)?.keys() ?? [])]) {
        if (shallowEqual(read(state.values, path), read(next, path))) {
          resets[path] = (resets[path] ?? 0) + 1;
        }
      }

      // New rows, where the person had arranged them: a control keeps nothing typed in its old place.
      const rows = Object.fromEntries(Object.keys(state.rows).map((path) => [path, []]));

      startFrom(next, { resets, rows: fitRows(next, rows) });
    },
    saved: (next) => {
      const now = state.values as Record<string, unknown>;
      // A control's refusal is newer than the submit too: nothing is sent while one stands.
      const refused = Object.keys(state.controls).map(rootOf);
      const kept = new Set(
        sent
          ? Object.keys(now).filter((key) => refused.includes(key) || !same(now[key], sent?.[key]))
          : [],
      );

      if (kept.size === 0) {
        startFrom(next, { resets: state.resets, rows: fitRows(next) });

        return;
      }

      const ofKept = <Value>(byPath: Record<string, Value>) =>
        Object.fromEntries(Object.entries(byPath).filter(([path]) => kept.has(rootOf(path))));
      const values = {
        ...(next as Record<string, unknown>),
        ...Object.fromEntries([...kept].map((key) => [key, now[key]])),
      };

      set({
        values,
        initial: next,
        attempted: false,
        tried: {},
        issues: check(values, false),
        refusals: {},
        problem: null,
        controls: ofKept(state.controls),
        touched: ofKept(state.touched),
        edited: ofKept(state.edited),
        rows: fitRows(values),
      });
    },
    refuse: (path, text) => core.refuse(path, text),
  };

  /** Whether nothing stands against the values: asked once per state, and only when read. */
  const isValid = (current: FormState) => {
    const issues = issuesOf(current);

    return (
      Object.keys(issues).length === 0 &&
      Object.keys(current.controls).length === 0 &&
      Object.values(current.refusals).every((refused) => refused.length === 0)
    );
  };

  /** The view a selector reads, one per state; `changed` and `valid` are counted only when read. */
  const views = new WeakMap<FormState, FormView<Values, Problem>>();

  const view = (current: FormState): FormView<Values, Problem> => {
    let made = views.get(current);

    if (!made) {
      let changed: boolean | undefined;
      let valid: boolean | undefined;

      made = {
        values: current.values as Values,
        pending: current.pending,
        attempted: current.attempted,
        problem: current.problem as Problem | null,
        get changed() {
          changed ??= !same(current.values, current.initial);

          return changed;
        },
        get valid() {
          valid ??= isValid(current);

          return valid;
        },
      };
      views.set(current, made);
    }

    return made;
  };

  /**
   * onSubmit's result, or what onThrow makes of its throw. An error onThrow doesn't take
   * goes on to the caller: swallowed, a failed save would look like nothing happened.
   */
  async function send(values: Output<Schema>): Promise<Result | void> {
    try {
      return await handlers.onSubmit(values, actions);
    } catch (error) {
      const result = handlers.onThrow?.(error);

      if (!result) {
        throw error;
      }

      return result;
    }
  }

  /**
   * Checks the values and, valid, hands them to `onSubmit`, keeping the server's refusals.
   * False when an invalid field should take the focus. One at a time: a code that submits
   * itself and a click on its button would otherwise send it twice.
   */
  async function submit(): Promise<boolean> {
    if (state.pending) {
      return true;
    }

    const result = validate(schema, state.values);

    // A new try: what the last one was refused for no longer stands.
    set({ attempted: true, issues: issuesByPath(result.issues), problem: null });

    // A control holding text it refused: the value it kept isn't what's on the screen.
    if (result.issues || Object.keys(state.controls).length > 0) {
      return false;
    }

    set({ pending: true });
    sent = state.values as Record<string, unknown>;

    try {
      const outcome = await send(result.value);

      if (!outcome || outcome.ok) {
        // Taken: what the server refused before no longer stands.
        set({ refusals: {} });

        if (outcome) {
          await handlers.onSuccess?.(outcome as Extract<Result, { ok: true }>, result.value);
        }

        return true;
      }

      // Every refusal is kept by its path, so a field that isn't on the screen now (a closed
      // section, another tab) shows its own once it is; what no field shows now goes to
      // onError, or the person would see nothing of it.
      const refusals: Record<string, Issue[]> = {};
      const hidden = new Set<string>();
      const { error } = outcome as Extract<Result, { ok: false }>;
      let unshown = Object.keys(error.fields ?? {}).length === 0;

      for (const [path, texts] of Object.entries(error.fields ?? {})) {
        const at = handlers.fieldPath ? handlers.fieldPath(path) : path;

        if (at === undefined) {
          unshown = true;

          continue;
        }

        (refusals[at] ??= []).push(...texts.map((text) => ({ message: text })));

        if (!shown.has(at)) {
          hidden.add(at);
        }
      }

      const untold = unshown || hidden.size > 0;

      set({ refusals, problem: untold ? error : null });

      if (untold) {
        handlers.onError?.(error, [...hidden]);
      }

      return false;
    } finally {
      sent = undefined;
      set({ pending: false });
    }
  }

  /** The first wrong control on the screen takes the focus. */
  function focusInvalid() {
    if (element.current) {
      // Rendered before it's looked for.
      flushSync(() => undefined);
      focusFirstInvalid(element.current);
    }
  }

  /** Checks and sends; invalid, or refused by the server, the first wrong control takes the focus. */
  async function submitForm() {
    const sent = await submit();

    if (!sent) {
      focusInvalid();
    }

    return sent;
  }

  /** Checks some of the paths as a submit checks them all, and sends nothing. */
  function checkPart(paths: readonly Path<Values>[]) {
    const { issues } = validate(schema, state.values);
    const byPath = issuesByPath(issues);

    set({
      tried: { ...state.tried, ...Object.fromEntries(paths.map((path) => [path, true] as const)) },
      issues: byPath,
    });

    const taken = ![...Object.keys(byPath), ...Object.keys(state.controls)].some((at) =>
      paths.some((path) => within(at, path)),
    );

    if (!taken) {
      focusInvalid();
    }

    return taken;
  }

  /** A path as a field takes it, `<TextField field={form.field('email')} />`: the same object every time. */
  function field<P extends Path<Values>>(path: P): FieldRef<PathValue<Values, P>> {
    let ref = refs.get(path);

    if (!ref) {
      ref = { path, core };
      refs.set(path, ref);
    }

    return ref as FieldRef<PathValue<Values, P>>;
  }

  return {
    id,
    /** What `useFormStore` reads and `useForm` keeps current; not for components. */
    store: {
      core,
      view,
      setOptions: (next: FormOptions<Schema, Result>) => {
        handlers = next;
      },
    } satisfies FormStore<Values, Problem> & {
      setOptions: (next: FormOptions<Schema, Result>) => void;
    },
    field,
    /**
     * The values now, for a handler that reads the whole form when it runs (a dialog
     * taking the texts to translate). Never in render: what is shown subscribes.
     */
    getValues: () => state.values as Values,
    setValue: actions.setValue,
    reset: actions.reset,
    refuse: actions.refuse,
    /*
     * Field and Subscribe are arrow functions, not methods: `<form.Field>` takes the function off
     * the form, and a method's type says it may need its `this` (lint's unbound-method).
     */
    /** `<form.Field name="file">{(field) => …}</form.Field>`: a field of a layout of its own. */
    Field: <P extends Path<Values>>({
      name,
      children,
    }: {
      name: P;
      children: (field: FieldBinding<PathValue<Values, P>>) => ReactNode;
    }) => children(useField(field(name))),
    /** `<form.Subscribe select={(values) => values.names}>{(names) => …}</form.Subscribe>` */
    Subscribe: <Selected>({
      select,
      children,
    }: {
      select: (values: Values) => Selected;
      children: (selected: Selected) => ReactNode;
    }) => children(useFormState(core, (current) => select(current.values as Values))),
    /** The form element's: `<Form {...form.props}>`. */
    props: {
      id,
      ref: element,
      // The schema checks, not the browser: `required` on a field mustn't bring its bubbles.
      noValidate: true,
      async onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        await submitForm();
      },
    },
    /**
     * Submits from code, as the button does: a page's own "Save" that sends this form among
     * others. False when a value is invalid or the server refused one.
     */
    submitForm,
    /**
     * Checks a part of the form, a step's fields before the next one: `form.check(['name',
     * 'address'])`, a group or a list with all that is under it. Invalid, those paths show their
     * errors from now on, as after a submit, the first wrong control takes the focus, and it is
     * `false`. What the server refused doesn't hold it, as it doesn't hold a submit.
     */
    check: checkPart,
    /**
     * The submit button's, wherever it stands (a dialog's footer), with the form's `pending`:
     * `<Button {...form.submit} disabled={pending}>`.
     */
    submit: {
      type: 'submit' as const,
      form: id,
      focusableWhenDisabled: true,
    },
  };
}

/** A form's store as `useFormStore` reads it. */
export interface FormStore<Values, Problem extends SubmitError = SubmitError> {
  readonly core: FormCore;
  readonly view: (state: FormState) => FormView<Values, Problem>;
}

/**
 * A slice of a form's state, re-rendering the caller only when it changes (TanStack Form's
 * `useStore(form.store, select)`): `useFormStore(form, (state) => state.pending)`,
 * `(state) => state.changed`, `(state) => state.values.mode`, `(state) => state.problem`.
 */
export function useFormStore<Values, Selected, Problem extends SubmitError = SubmitError>(
  form: { readonly store: FormStore<Values, Problem> },
  select: (state: FormView<Values, Problem>) => Selected,
): Selected {
  const { core, view } = form.store;

  return useFormState(core, (current) => select(view(current)));
}

/**
 * A form on its schema. The object it returns is the same for the form's life: pass it,
 * or `form.field(path)`, to parts and fields freely; what changes is read with
 * `useFormStore(form, select)` and the fields' own hooks.
 */
export function useForm<
  Schema extends StandardSchemaV1,
  Result extends SubmitResult = SubmitResult,
>(schema: Schema, options: FormOptions<Schema, Result>) {
  const id = useId();
  const [form] = useState(() => createForm(schema, id, options));

  // The newest handlers, whatever render the submit happens after.
  useEffect(() => {
    form.store.setOptions(options);
  });

  return form;
}

/** A form of useForm, for a component that renders a part of it: `FormOf<typeof SignInSchema>`. */
export type FormOf<Schema extends StandardSchemaV1> = ReturnType<
  typeof useForm<Schema, SubmitResult>
>;
