'use client';

import { Flag } from '@jobber-space/components/flag';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';

const offices = [
  { city: 'Chișinău', country: 'Moldova', code: 'MD', people: 42 },
  { city: 'Iași', country: 'Romania', code: 'RO', people: 18 },
  { city: 'Lisbon', country: 'Portugal', code: 'PT', people: 7 },
];

export default function CountryColumn() {
  return (
    <TableFrame className="w-full max-w-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Office</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>People</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {offices.map((office) => (
            <TableRow key={office.city}>
              <TableCell>{office.city}</TableCell>
              <TableCell>
                {/* The flag is hidden from screen readers: the name beside it says the country. */}
                <span className="flex items-center gap-2">
                  <Flag code={office.code} />
                  {office.country}
                </span>
              </TableCell>
              <TableCell>{office.people}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  );
}
