import {
  anchoredMotion,
  anchoredOutOfFlow,
  controlGroup,
  controlSize,
  groupButton,
  groupInput,
  inPlacePopup,
  popupSurface,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The parts every date picker shares (DatePicker, DateRangePicker, DateTimePicker): the
 * field's box (`controlGroup`: the focus outline while a part inside has focus, red while
 * what was typed isn't taken), the text field a date is typed in, the dash between a
 * range's two, the calendar button at the end, the error under the box, and a popup
 * without padding (the calendar has its own).
 */
export const datePickerStyles = tv({
  slots: {
    group: [controlGroup, 'ps-1 tabular-nums'],
    // As wide as a date and its padding; a range's two share the box. A DateTimePicker's
    // time follows it.
    input: [
      groupInput,
      'tabular-nums aria-invalid:text-danger data-invalid:text-danger',
      'read-only:cursor-default disabled:cursor-not-allowed',
    ],
    dash: 'shrink-0 text-neutral-subtle',
    trigger: [
      groupButton,
      'ms-auto [&_svg]:size-icon-md',
      'data-open:bg-neutral-subtle-hover data-open:text-neutral',
    ],
    error: 'text-sm text-danger',
    // A popover's panel (popover.css) with no padding of its own: the calendar has it.
    popup: [
      popupSurface,
      inPlacePopup,
      anchoredOutOfFlow,
      anchoredMotion,
      'max-w-(--available-width) p-(--ui-popup-p) [--ui-popup-p:var(--popover-padding,calc(--spacing(4)*var(--density)))]',
      sheetPresentation,
      'p-0',
    ],
    footer: 'flex items-center justify-end gap-2 border-t border-neutral px-3 py-2',
    // A range's draft, at the footer's start before its buttons (DateRangePicker).
    draft: 'me-auto min-w-0 truncate text-sm text-neutral-muted tabular-nums',
    // Ready periods beside the calendar (DateRangePicker); above it on a narrow screen.
    presets: [
      'm-0 flex min-w-0 flex-col gap-0.5 border-0 p-2',
      'border-b border-neutral sm:min-w-48 sm:border-e sm:border-b-0',
    ],
    preset: [
      'flex h-control-md w-full items-center justify-between gap-2 rounded-md px-2.5 text-start text-md whitespace-nowrap text-neutral outline-none',
      'focus-ring hover:bg-neutral-subtle-hover focus-visible:-outline-offset-2',
      'aria-pressed:bg-primary-subtle aria-pressed:font-medium aria-pressed:text-primary',
      'max-sm:h-tap max-sm:text-lg [&_svg]:size-icon-sm [&_svg]:shrink-0',
    ],
    separator: 'my-1 shrink-0 border-t border-neutral',
    // The popup with presets beside the calendar; above it on a narrow screen.
    split: 'flex max-sm:flex-col',
    // A range's one button, among a report's filters (DateRangePicker): its text as wide as
    // it needs, cut short past the screen's width; the placeholder muted.
    button: [
      'max-w-full min-w-0 justify-start tabular-nums',
      'data-open:bg-neutral-subtle-hover data-placeholder:text-neutral-muted',
    ],
    buttonText: 'min-w-0 truncate',
    // The switch over a range's calendar (Between, From, Until), as wide as the calendar.
    bounds: 'px-3 pt-3 *:w-full',
  },
  variants: {
    size: {
      sm: { group: controlSize.sm },
      md: { group: controlSize.md },
      lg: { group: controlSize.lg },
      xl: { group: controlSize.xl },
    },
  },
  defaultVariants: { size: 'md' },
});
