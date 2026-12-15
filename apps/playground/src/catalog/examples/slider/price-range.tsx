'use client';

import { useState } from 'react';

import { Field, FieldTitle } from '@jobber-space/components/field';
import { Slider } from '@jobber-space/components/slider';

const products = [
  { name: 'Desk lamp', price: 35 },
  { name: 'Office chair', price: 180 },
  { name: 'Standing desk', price: 420 },
  { name: 'Monitor arm', price: 90 },
  { name: 'Headset', price: 65 },
];

// Prices as a shop shows them, in euros without cents.
const euros = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;

export default function PriceRange() {
  const [range, setRange] = useState([50, 200]);
  const [low = 0, high = 0] = range;

  const shown = products.filter((product) => product.price >= low && product.price <= high);

  return (
    <div className="flex w-72 flex-col gap-4">
      {/* A range has two thumbs, each named by its own label, so the field takes a title. */}
      <Field>
        <FieldTitle>Price</FieldTitle>
        <Slider
          value={range}
          onValueChange={setRange}
          min={0}
          max={500}
          step={10}
          format={euros}
          thumbLabels={['Lowest price', 'Highest price']}
        />
      </Field>
      <p className="text-sm text-neutral-muted">
        {shown.length} of {products.length} products between €{low} and €{high}
      </p>
    </div>
  );
}
