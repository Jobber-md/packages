'use client';

import { useState } from 'react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectInput,
  SelectItem,
  SelectList,
  SelectStatus,
  SelectTrigger,
} from '@jobber-space/components/select';

// The search reads the labels and the keywords, so a country is found by its code too.
const countries = [
  { value: 'at', label: 'Austria', keywords: ['AT'] },
  { value: 'be', label: 'Belgium', keywords: ['BE'] },
  { value: 'bg', label: 'Bulgaria', keywords: ['BG'] },
  { value: 'hr', label: 'Croatia', keywords: ['HR'] },
  { value: 'cz', label: 'Czechia', keywords: ['CZ'] },
  { value: 'dk', label: 'Denmark', keywords: ['DK'] },
  { value: 'ee', label: 'Estonia', keywords: ['EE'] },
  { value: 'fi', label: 'Finland', keywords: ['FI'] },
  { value: 'fr', label: 'France', keywords: ['FR'] },
  { value: 'de', label: 'Germany', keywords: ['DE'] },
  { value: 'gr', label: 'Greece', keywords: ['GR'] },
  { value: 'md', label: 'Moldova', keywords: ['MD'] },
  { value: 'pl', label: 'Poland', keywords: ['PL'] },
  { value: 'ro', label: 'Romania', keywords: ['RO'] },
];

export default function LongList() {
  const [country, setCountry] = useState<string | null>('md');

  return (
    <Field className="w-64">
      <FieldLabel>Country</FieldLabel>
      <Select items={countries} value={country} onValueChange={setCountry}>
        <SelectTrigger placeholder="Choose a country" />
        <SelectContent>
          <SelectInput aria-label="Search countries" placeholder="Search countries" />
          <SelectEmpty>No countries found.</SelectEmpty>
          <SelectList>
            {countries.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectList>
          <SelectStatus />
        </SelectContent>
      </Select>
    </Field>
  );
}
