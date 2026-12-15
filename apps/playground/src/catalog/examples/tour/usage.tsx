'use client';

import { BellIcon, ClipboardListIcon, SearchIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';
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
import type { TourOutcome, TourStep } from '@jobber-space/components/tour';

interface Step extends TourStep {
  title: string;
  text: string;
}

const steps: Step[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    text: 'A short look round your training space: three stops, a minute at most.',
    target: null,
  },
  {
    id: 'tests',
    title: 'My tests',
    text: 'The tests your trainer assigned, with their due dates.',
    target: '[data-tour="example-tests"]',
  },
  {
    id: 'search',
    title: 'Search',
    text: 'Pages, materials and people, from anywhere.',
    target: '[data-tour="example-search"]',
  },
  {
    id: 'news',
    title: 'What’s new',
    text: 'New tests and results land here.',
    target: '[data-tour="example-news"]',
  },
];

// An app stores that the tour was seen here, so it doesn't start again on the next visit.
function save(outcome: TourOutcome) {
  toast.success(outcome === 'completed' ? 'Tour finished' : 'Tour skipped');
}

export default function Usage() {
  const tour = useTour(steps, { onClose: save });

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Button className="self-start" onClick={tour.start}>
        Show me round
      </Button>

      <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral p-2">
        <Button variant="ghost" tone="neutral" data-tour="example-tests">
          <ClipboardListIcon aria-hidden />
          My tests
        </Button>
        <div className="flex items-center gap-1">
          <Button variant="ghost" tone="neutral" aria-label="Search" data-tour="example-search">
            <SearchIcon aria-hidden />
          </Button>
          <Button variant="ghost" tone="neutral" aria-label="What’s new" data-tour="example-news">
            <BellIcon aria-hidden />
          </Button>
        </div>
      </div>

      <Tour {...tour.props}>
        <TourSpotlight />
        <TourContent side="bottom" aria-label="Product tour">
          <TourHeader>
            <TourProgress>
              {tour.index + 1} / {tour.count}
            </TourProgress>
            <TourTitle>{tour.step?.title}</TourTitle>
            <TourDescription>{tour.step?.text}</TourDescription>
          </TourHeader>
          <TourFooter>
            <TourSkip>Skip</TourSkip>
            <TourActions>
              <TourBack>Back</TourBack>
              <TourNext>{tour.last ? 'Done' : 'Next'}</TourNext>
            </TourActions>
          </TourFooter>
        </TourContent>
      </Tour>
    </div>
  );
}
