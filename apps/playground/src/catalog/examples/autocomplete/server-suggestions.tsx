'use client';

import { useAsyncOptions } from '@jobber-space/components/async-options';
import type { AsyncOptionsContext } from '@jobber-space/components/async-options';
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from '@jobber-space/components/autocomplete';
import { Field, FieldLabel } from '@jobber-space/components/field';

const streets = [
  '12 Acacia Avenue',
  '4 Birch Lane',
  '27 Cedar Road',
  '9 Chestnut Street',
  '15 Elm Street',
  '31 Linden Way',
  '8 Maple Court',
  '22 Oak Street',
];

/*
 * An invented address search, as a server would answer it after half a second. A newer
 * search aborts this one: an app passes the signal to its fetch.
 */
function searchAddresses(query: string, { signal }: AsyncOptionsContext) {
  return new Promise<string[]>((done, fail) => {
    const timer = setTimeout(() => {
      const text = query.trim().toLowerCase();

      done(streets.filter((street) => street.toLowerCase().includes(text)));
    }, 500);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      fail(signal.reason);
    });
  });
}

export default function ServerSuggestions() {
  // Nothing loads until two letters are typed: one letter matches half the streets.
  const results = useAsyncOptions(searchAddresses, { minLength: 2 });

  return (
    <Field className="w-80">
      <FieldLabel>Street address</FieldLabel>
      <Autocomplete
        items={results.items}
        filter={false}
        status={results.status}
        onValueChange={(text) => results.setQuery(text)}
      >
        <AutocompleteInput placeholder="Start typing an address" />
        <AutocompleteContent>
          <AutocompleteEmpty>
            {(state) => (state.empty && !state.loading ? 'No address found.' : null)}
          </AutocompleteEmpty>
          <AutocompleteList>
            {results.items.map((street) => (
              <AutocompleteItem key={street} value={street}>
                {street}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
          <AutocompleteStatus>
            {(state) => (state.loading ? 'Searching…' : null)}
          </AutocompleteStatus>
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  );
}
