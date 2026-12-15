'use client';

import { useId } from 'react';

import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';

const reports = [
  { value: 'sales', label: 'Sales by region' },
  { value: 'calls', label: 'Calls per agent' },
  { value: 'refunds', label: 'Refunds this month' },
];

// Every value the parent box ticks, so it draws right on the server too.
const allReports = reports.map((report) => report.value);

export default function SelectAll() {
  const parentId = useId();

  return (
    <FieldSet className="w-64">
      <FieldLegend>Reports to export</FieldLegend>
      <CheckboxGroup defaultValue={['calls']} allValues={allReports}>
        <div className="flex items-center gap-2">
          <Checkbox id={parentId} parent />
          <label htmlFor={parentId} className="text-md text-neutral">
            All reports
          </label>
        </div>
        {reports.map((report) => (
          <label key={report.value} className="flex items-center gap-2 ps-6 text-md text-neutral">
            <Checkbox value={report.value} />
            {report.label}
          </label>
        ))}
      </CheckboxGroup>
    </FieldSet>
  );
}
