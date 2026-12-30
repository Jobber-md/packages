/*
 * Which tab is selected, and which takes the Tab key, when the selected one isn't in the list: it
 * was removed, or `defaultValue` names none of them. Without this no tab would be a stop, and the
 * list couldn't be reached by keyboard.
 */

/** A tab of the list, in the page's order. */
export type ListedTab = { value: string; disabled: boolean };

const has = (tabs: readonly ListedTab[], value: string | null) =>
  tabs.some((tab) => tab.value === value);

const firstEnabled = (tabs: readonly ListedTab[]) => tabs.find((tab) => !tab.disabled)?.value;

/**
 * The value once the list's tabs have changed: `value` itself while its tab is there, or where no
 * tab could take its place. `awaited` is a `defaultValue` whose tab hasn't come yet, and is
 * selected as it does. `initial` is the list's first look at its tabs, when nothing chosen
 * selects the first one too; later, `null` was somebody's choice.
 */
export function valueAmong(
  tabs: readonly ListedTab[],
  value: string | null,
  { awaited, initial }: { awaited: string | null; initial: boolean },
): string | null {
  if (awaited !== null && has(tabs, awaited)) {
    return awaited;
  }

  if (has(tabs, value) || (value === null && !initial)) {
    return value;
  }

  return firstEnabled(tabs) ?? value;
}

/**
 * The tab that takes the Tab key in the selected one's place: the first enabled one, or the first
 * where all are disabled. `null` while the selected tab is there, as it is the stop itself.
 */
export function stopAmong(tabs: readonly ListedTab[], value: string | null): string | null {
  return has(tabs, value) ? null : (firstEnabled(tabs) ?? tabs[0]?.value ?? null);
}
