/**
 * A ui-sdk part's props, each also taking an explicit `undefined`. ui-sdk's own props refuse
 * one under `exactOptionalPropertyTypes` (`accept?: string | readonly string[]`, TS2375; still
 * so in 0.1.0-beta.26 for every part the kit hands its props on to as they are,
 * checked with tsc: mostly `className` and `id`, then `value`, `container` and `disabled`. vercel-labs/ui#488, closed by
 * #754, fixed only a primitive's `options`; Accordion takes it in `value`, `defaultValue` and
 * `onValueChange` alone),
 * and call sites pass it all the time (`disabled={busy || undefined}`, `className={className}`),
 * as Base UI's props allowed. A wrapper takes these and hands them on through `defined()`.
 *
 * `Strict` names the props that stay as they are: a root's `multiple`, which tells a single
 * value from a list (`Loose<SelectProps, 'multiple'>`), so the types still narrow by it.
 * Without it the type stays a plain mapped one, which `defined()` infers its `Props` through.
 */
export type Loose<Props, Strict extends PropertyKey = never> = [Strict] extends [never]
  ? { [K in keyof Props]: Props[K] | undefined }
  : { [K in keyof Props]: K extends Strict ? Props[K] : Props[K] | undefined };

/**
 * The props without the keys set to `undefined`: the part's own props, with no cast at the
 * call site. ui-sdk reads an explicit `undefined` as unset anyway (0.1.0-beta.7), but a prop
 * the wrapper sets before the spread (`autoCapitalize="none" {...defined(props)}`) is kept.
 * `mergeProps` skips an `undefined` itself and takes the props as they are.
 */
export function defined<Props>(props: Loose<Props>): Props {
  const given: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined) {
      given[key] = value;
    }
  }

  // Each key left holds a value of its prop, never the `undefined` Loose added.
  return given as Props;
}

/**
 * The prop of an axis: its value, or nothing. Apart from the axis's type, which is `never` in the
 * kit itself and where an app names nothing, and a union written with `never` says nothing.
 */
export type Given<Value extends string> = Value | undefined;
