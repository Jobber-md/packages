'use client';

import { useState } from 'react';

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@jobber-space/components/autocomplete';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';

// The companies already in the address book: suggestions, not the only answers.
const companies = [
  'Acme Logistics',
  'Blue River Bakery',
  'Northwind Traders',
  'Orchard Dental',
  'Riverside Clinic',
  'Summit Insurance',
];

export default function Company() {
  const [company, setCompany] = useState('');

  return (
    <Field className="w-72">
      <FieldLabel>Company</FieldLabel>
      <Autocomplete items={companies} value={company} onValueChange={setCompany}>
        <AutocompleteInput placeholder="Type a company" showClear clearLabel="Clear company" />
        <AutocompleteContent>
          <AutocompleteEmpty>No match: the company is saved as typed.</AutocompleteEmpty>
          <AutocompleteList>
            {companies.map((name) => (
              <AutocompleteItem key={name} value={name}>
                {name}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>Pick one you have worked with, or type a new one.</FieldDescription>
    </Field>
  );
}
