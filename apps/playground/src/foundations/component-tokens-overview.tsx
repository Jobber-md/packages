'use client';

import { BoldIcon, GraduationCapIcon, InfoIcon, ItalicIcon } from 'lucide-react';

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@jobber-space/components/accordion';
import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@jobber-space/components/avatar';
import { Calendar } from '@jobber-space/components/calendar';
import { chartSeriesColor } from '@jobber-space/components/chart';
import { ColumnChart } from '@jobber-space/components/chart-column';
import { IconTile } from '@jobber-space/components/icon-tile';
import { Message, MessageBubble, MessageHeader } from '@jobber-space/components/message';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@jobber-space/components/progress';
import { Status, StatusIndicator } from '@jobber-space/components/status';
import { Toggle } from '@jobber-space/components/toggle';
import {
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
} from '@jobber-space/components/toolbar';

import { calendarLabels } from '#/catalog/demos/date-picker-demo';
import { playgroundLocale } from '#/lib/locale';

/** What an app may make of everything else on a page: round days, thick bars, a heavier type. */
export const overviewLook = {
  '--calendar-day-size': '2.5rem',
  '--calendar-day-radius': '999px',
  '--calendar-day-selected-bg': 'var(--surface-inverse)',
  '--calendar-day-selected-bg-hover': 'var(--surface-inverse)',
  '--calendar-day-selected-text': 'var(--text-inverse)',
  '--calendar-range-bg': 'var(--bg-neutral-subtle)',
  '--calendar-range-bg-hover': 'var(--bg-neutral-subtle-hover)',
  '--calendar-caption-font-weight': '600',
  '--calendar-weekday-text': 'var(--text-neutral)',
  '--chart-height': '11rem',
  '--chart-column-radius': '999px',
  '--chart-column-width': '1rem',
  '--chart-grid-border': 'transparent',
  '--chart-title-font-size': 'var(--text-md)',
  '--alert-radius': '1rem',
  '--alert-padding': '1rem',
  '--alert-border-width': '1px',
  '--alert-title-font-weight': '600',
  '--progress-track-size': '0.875rem',
  '--progress-track-radius': '0.25rem',
  '--progress-indicator-bg': 'var(--surface-inverse)',
  '--avatar-size': '2.75rem',
  '--avatar-radius': '0.75rem',
  '--avatar-group-gap': '-0.75rem',
  '--icon-tile-radius': '1rem',
  '--icon-tile-soft-text': 'var(--text-neutral)',
  '--status-indicator-size': '0.625rem',
  '--status-indicator-radius': '2px',
  '--message-bubble-radius': '1.25rem',
  '--message-bubble-primary-bg': 'var(--surface-inverse)',
  '--message-bubble-primary-text': 'var(--text-inverse)',
  '--toolbar-radius': '999px',
  '--toolbar-item-radius': '999px',
  '--toolbar-shadow': 'var(--elevation-raised)',
  '--accordion-border': 'var(--border-control)',
  '--accordion-trigger-font-weight': '600',
  '--accordion-trigger-padding-block': '1rem',
} satisfies Record<`--${string}`, string>;

const days = [
  { day: 'Mon', passed: 12 },
  { day: 'Tue', passed: 18 },
  { day: 'Wed', passed: 9 },
  { day: 'Thu', passed: 22 },
  { day: 'Fri', passed: 15 },
];

export function Overview() {
  return (
    <div className="flex flex-col gap-6">
      <Toolbar aria-label="Lesson">
        <Toggle aria-label="Bold" defaultPressed>
          <BoldIcon aria-hidden />
        </Toggle>
        <Toggle aria-label="Italic">
          <ItalicIcon aria-hidden />
        </Toggle>
        <ToolbarSeparator />
        <ToolbarButton>Insert a field</ToolbarButton>
        <ToolbarLink href="#guide">Guide</ToolbarLink>
      </Toolbar>
      <Alert tone="info">
        <InfoIcon aria-hidden />
        <AlertBody>
          <AlertTitle>The course starts on Monday</AlertTitle>
          The links go out the evening before.
        </AlertBody>
      </Alert>
      <div className="flex flex-wrap items-center gap-4">
        <IconTile variant="soft" tone="primary">
          <GraduationCapIcon aria-hidden />
        </IconTile>
        <AvatarGroup aria-hidden>
          <Avatar>
            <AvatarFallback>AR</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>IC</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
        <Status tone="success">
          <StatusIndicator />
          Published
        </Status>
      </div>
      <Progress value={64} locale={playgroundLocale}>
        <ProgressLabel>Lessons done</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="max-w-full overflow-x-auto">
        <Calendar
          locale={playgroundLocale}
          labels={calendarLabels}
          mode="range"
          defaultMonth="2026-03-01"
          defaultValue={['2026-03-10', '2026-03-13']}
        />
      </div>
      <ColumnChart
        data={days}
        x="day"
        series={{ passed: { label: 'Passed', color: chartSeriesColor(0) } }}
        integer
        label="Tests passed by day"
        title="Tests passed by day"
      />
      <div className="flex flex-col gap-1">
        <Message>
          <MessageHeader>Agent</MessageHeader>
          <MessageBubble tone="primary">Is Tuesday at nine still good for you?</MessageBubble>
        </Message>
        <Message layout="end">
          <MessageBubble>Yes, it is.</MessageBubble>
        </Message>
      </div>
      <Accordion defaultValue={['score']}>
        <AccordionItem value="score">
          <AccordionTrigger>What is the passing score?</AccordionTrigger>
          <AccordionPanel>80%, and you may try twice.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="late">
          <AccordionTrigger>What if I am late?</AccordionTrigger>
          <AccordionPanel>The recording stays open for a week.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
