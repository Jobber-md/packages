'use client';

import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@jobber-space/components/meter';

const quotas = [
  { label: 'Storage', used: 7.4, limit: 10, unit: 'GB' },
  { label: 'Seats', used: 9, limit: 10, unit: 'seats' },
];

export default function UsageQuotas() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {quotas.map((quota) => (
        <Meter
          key={quota.label}
          value={quota.used}
          max={quota.limit}
          // Close to the limit, the fill turns to a warning before the plan runs out.
          tone={quota.used / quota.limit >= 0.9 ? 'warning' : 'primary'}
          getValueLabel={(value) => `${value} of ${quota.limit} ${quota.unit}`}
        >
          <MeterLabel>{quota.label}</MeterLabel>
          <MeterValue>{`${quota.used} of ${quota.limit} ${quota.unit}`}</MeterValue>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  );
}
