/** ui-sdk takes a part's class as a string, or as a function of the part's state. */
export type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/**
 * A class of the kit's own before the app's, in either form: for a marker the app's classes read
 * (CollapsibleTrigger's `group`), not for a look, which is CSS.
 */
export function withClass<State>(
  own: string,
  className: ClassName<State>,
): Exclude<ClassName<State>, undefined> {
  const join = (given: string | undefined) => (given ? `${own} ${given}` : own);

  return typeof className === 'function'
    ? (state: State) => join(className(state))
    : join(className);
}
