'use client';

import { useState } from 'react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@jobber-space/components/select';

const departments = [
  { value: 'support', label: 'Customer support' },
  { value: 'sales', label: 'Sales' },
  { value: 'billing', label: 'Billing' },
  { value: 'training', label: 'Training' },
];

export default function Department() {
  const [department, setDepartment] = useState<string | null>(null);

  return (
    <Field className="w-64">
      <FieldLabel>Department</FieldLabel>
      {/* The items on the root give the trigger its label before the list has ever opened. */}
      <Select items={departments} value={department} onValueChange={setDepartment}>
        <SelectTrigger placeholder="Choose a department" />
        <SelectContent>
          {departments.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
