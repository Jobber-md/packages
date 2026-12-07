'use client';

import { BookOpenIcon, ClipboardListIcon, SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { Button } from '@jobber-space/components/button';
import { IconButton } from '@jobber-space/components/icon-button';
import {
  Tour,
  TourActions,
  TourBack,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourProgress,
  TourSkip,
  TourSpotlight,
  TourTitle,
  useTour,
} from '@jobber-space/components/tour';
import type { TourStep } from '@jobber-space/components/tour';
import { cn } from '@jobber-space/components/utils';

type Side = 'right' | 'bottom' | 'left' | 'top';

interface TourDemoStep extends TourStep {
  title: string;
  text: string;
}

const allSteps: TourDemoStep[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    text: 'A short look round your training space: three stops, a minute at most.',
    target: null,
  },
  {
    id: 'tests',
    title: 'My tests',
    text: 'The tests your trainer assigned, with the due dates.',
    target: '[data-tour="playground-tour-tests"]',
  },
  {
    id: 'search',
    title: 'Search',
    text: 'Pages, materials and people, from anywhere.',
    target: '[data-tour="playground-tour-search"]',
  },
  {
    id: 'avatar',
    title: 'Your menu',
    text: 'Your profile, the language and the theme. The tour can be replayed from here.',
    target: '[data-tour="playground-tour-avatar"]',
  },
];

/**
 * A tour over a mock of the shell, inside the preview, from its steps as data (`useTour`):
 * each step's element is found by its selector. With `late` one step's element is missing
 * during the tour until 1.5 s after its step starts, as a block streaming in: the step before
 * stays on screen (`pending`) until it comes, or, on the first step, nothing shows until then.
 * `never`: the search's element never comes, and its step is skipped after 3 s.
 */
export function TourDemo({
  welcome,
  side,
  layout,
  late,
}: {
  welcome: boolean;
  side: Side;
  layout: 'auto' | 'card';
  late: 'none' | 'tests' | 'avatar' | 'never';
}) {
  const [outcome, setOutcome] = useState<string | null>(null);
  const [arrived, setArrived] = useState(false);
  const steps = welcome ? allSteps : allSteps.filter((step) => step.target);
  const tour = useTour(steps, { timeout: 3000, onClose: setOutcome });
  const step = tour.step ?? steps[0]!;
  const waiting = late !== 'none' && late !== 'never' && tour.open && !arrived;
  const due = waiting && step.id === late;

  useEffect(() => {
    if (!due) {
      return;
    }

    const timer = setTimeout(() => setArrived(true), 1500);

    return () => clearTimeout(timer);
  }, [due]);

  const start = () => {
    setOutcome(null);
    setArrived(false);
    tour.start();
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center gap-3">
        <Button onClick={start}>Start the tour</Button>
        {outcome ? <span className="text-sm text-neutral-muted">Ended: {outcome}</span> : null}
      </div>

      <div className="grid grid-cols-[10rem_minmax(0,1fr)] overflow-hidden rounded-lg border border-neutral">
        <nav aria-label="Demo" className="flex flex-col gap-1 border-e border-neutral p-2">
          {[
            { target: 'playground-tour-tests', label: 'My tests', Icon: ClipboardListIcon },
            { target: null, label: 'Knowledge base', Icon: BookOpenIcon },
          ].map(({ target, label, Icon }) =>
            waiting && late === 'tests' && target ? null : (
              <a
                key={label}
                href="#top"
                data-tour={target ?? undefined}
                className="flex h-control-md items-center gap-2 rounded-md px-2 text-md text-neutral hover:bg-neutral-subtle-hover [&_svg]:size-icon-md"
              >
                <Icon aria-hidden />
                {label}
              </a>
            ),
          )}
        </nav>
        <div className="flex flex-col gap-3 p-3">
          <div className="flex items-center justify-end gap-2">
            <IconButton
              data-tour={late === 'never' ? undefined : 'playground-tour-search'}
              aria-label="Search"
            >
              <SearchIcon aria-hidden />
            </IconButton>
            {waiting && late === 'avatar' ? null : (
              <Avatar data-tour="playground-tour-avatar" size="sm">
                <AvatarFallback>IR</AvatarFallback>
              </Avatar>
            )}
          </div>
          <p className="text-md text-neutral-muted">3 tests due this week.</p>
        </div>
      </div>

      <Tour {...tour.props} layout={layout}>
        <TourSpotlight />
        <TourDemoStepContent step={step} index={tour.index} count={tour.count} side={side} />
      </Tour>
    </div>
  );
}

/**
 * One step's popup, from the demo's own step and count: while the next step's element is
 * pending, the tour keeps these children, so the texts stay those of the step on screen.
 */
function TourDemoStepContent({
  step,
  index,
  count,
  side,
}: {
  step: TourDemoStep;
  index: number;
  count: number;
  side: Side;
}) {
  const last = index + 1 >= count;

  return (
    <TourContent side={side} aria-label="Product tour">
      <TourHeader>
        <TourProgress>
          {index + 1} / {count}
        </TourProgress>
        <TourTitle>{step.title}</TourTitle>
        <TourDescription>{step.text}</TourDescription>
      </TourHeader>
      <TourFooter className={cn(last && 'justify-end')}>
        {last ? null : <TourSkip>Skip</TourSkip>}
        <TourActions>
          <TourBack>Back</TourBack>
          <TourNext>{last ? 'Done' : 'Next'}</TourNext>
        </TourActions>
      </TourFooter>
    </TourContent>
  );
}
