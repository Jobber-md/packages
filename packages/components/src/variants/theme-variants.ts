import type { alertDialogVariants } from '#/components/alert-dialog/alert-dialog-variants.js';
import type { audioPlayerVariants } from '#/components/audio-player/audio-player-variants.js';
import type { autocompleteVariants } from '#/components/autocomplete/autocomplete-variants.js';
import type { avatarVariants } from '#/components/avatar/avatar-variants.js';
import type { badgeVariants } from '#/components/badge/badge.js';
import type { buttonVariants } from '#/components/button/button-variants.js';
import type { cardVariants } from '#/components/card/card-variants.js';
import type { chipVariants } from '#/components/chip/chip-variants.js';
import type { codeBlockVariants } from '#/components/code-block/code-block-variants.js';
import type { comboboxVariants } from '#/components/combobox/combobox-variants.js';
import type { commandTriggerVariants } from '#/components/command-trigger/command-trigger-variants.js';
import type { copyButtonVariants } from '#/components/copy-button/copy-button-variants.js';
import type { dataListVariants } from '#/components/data-list/data-list-variants.js';
import type { dateInputVariants } from '#/components/date-input/date-input-variants.js';
import type { datePickerVariants } from '#/components/date-picker/date-picker-variants.js';
import type { dialogVariants } from '#/components/dialog/dialog-variants.js';
import type { emptyVariants } from '#/components/empty/empty-variants.js';
import type { fieldVariants } from '#/components/field/field-variants.js';
import type { iconTileVariants } from '#/components/icon-tile/icon-tile.js';
import type { inputGroupVariants } from '#/components/input-group/input-group-variants.js';
import type { inputVariants } from '#/components/input/input-variants.js';
import type { messageVariants } from '#/components/message/message-variants.js';
import type { numberInputVariants } from '#/components/number-input/number-input-variants.js';
import type { passwordInputVariants } from '#/components/password-input/password-input-variants.js';
import type { phoneInputVariants } from '#/components/phone-input/phone-input-variants.js';
import type { progressRingVariants } from '#/components/progress-ring/progress-ring-variants.js';
import type { rowListVariants } from '#/components/row-list/row-list-variants.js';
import type { segmentedControlVariants } from '#/components/segmented-control/segmented-control-variants.js';
import type { selectVariants } from '#/components/select/select-variants.js';
import type { skeletonVariants } from '#/components/skeleton/skeleton-variants.js';
import type { statusVariants } from '#/components/status/status.js';
import type { timeInputVariants } from '#/components/time-input/time-input-variants.js';
import type { toggleGroupVariants } from '#/components/toggle-group/toggle-group-variants.js';
import type { tones } from '#/styles/tone.js';

type Values<Axes extends Record<string, readonly string[]>> = {
  [Axis in keyof Axes]: Axes[Axis][number];
};

/**
 * The values the kit's theme has a look for, by part: an app that keeps the theme for some parts
 * names them in its own `Variants` (`toggleGroup: ThemeVariants['toggleGroup']`), or adds to them.
 */
export type ThemeVariants = {
  tone: (typeof tones)[number];
  alertDialog: Values<typeof alertDialogVariants>;
  audioPlayer: Omit<Values<typeof audioPlayerVariants>, 'size'>;
  autocomplete: Values<typeof autocompleteVariants>;
  avatar: Values<typeof avatarVariants>;
  badge: Omit<Values<typeof badgeVariants>, 'tone'>;
  button: Omit<Values<typeof buttonVariants>, 'tone'>;
  card: Values<typeof cardVariants>;
  chip: Values<typeof chipVariants>;
  codeBlock: Omit<Values<typeof codeBlockVariants>, 'tone'>;
  combobox: Values<typeof comboboxVariants>;
  commandTrigger: Values<typeof commandTriggerVariants>;
  copyButton: Omit<Values<typeof copyButtonVariants>, 'tone'>;
  dataList: Values<typeof dataListVariants>;
  dateInput: Values<typeof dateInputVariants>;
  datePicker: Values<typeof datePickerVariants>;
  dialog: Values<typeof dialogVariants>;
  empty: Values<typeof emptyVariants>;
  field: Values<typeof fieldVariants>;
  iconTile: Omit<Values<typeof iconTileVariants>, 'tone'>;
  input: Values<typeof inputVariants>;
  inputGroup: Values<typeof inputGroupVariants>;
  message: Values<typeof messageVariants>;
  numberInput: Values<typeof numberInputVariants>;
  passwordInput: Values<typeof passwordInputVariants>;
  phoneInput: Values<typeof phoneInputVariants>;
  progressRing: Omit<Values<typeof progressRingVariants>, 'tone'>;
  rowList: Values<typeof rowListVariants>;
  segmentedControl: Values<typeof segmentedControlVariants>;
  select: Values<typeof selectVariants>;
  skeleton: Values<typeof skeletonVariants>;
  status: Omit<Values<typeof statusVariants>, 'tone'>;
  timeInput: Values<typeof timeInputVariants>;
  toggleGroup: Values<typeof toggleGroupVariants>;
};
