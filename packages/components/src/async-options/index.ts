/*
 * Options loaded as someone types, from ui-sdk: it waits for typing to pause, drops the
 * answer of a search a newer one replaced (its `signal` aborts, even when the loader is a
 * server action that can't be cancelled), keeps the last items while the next ones load
 * and cancels on unmount. Hand `status` to the list (Combobox, Command, a Select with a
 * SelectInput and a SelectStatus) with `filter={false}`.
 *
 *   const people = useAsyncOptions((query) => searchPeople(query), { immediate: true });
 *   <Combobox items={people.items} status={people.status} query={people.query}
 *     onQueryChange={people.setQuery} filter={false}>…</Combobox>
 *
 * A failure the loader throws is `status: 'error'` with the thrown value in `error`.
 */
export { useAsyncOptions } from '@ui-sdk/react/async-options';
export type {
  AsyncOptionsContext,
  AsyncOptionsOptions,
  AsyncOptionsStatus,
} from '@ui-sdk/react/async-options';
