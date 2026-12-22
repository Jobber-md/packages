import { accordionStory } from './stories/accordion';
import { actionBarStory } from './stories/action-bar';
import { alertStory } from './stories/alert';
import { alertDialogStory } from './stories/alert-dialog';
import { audioPlayerStory } from './stories/audio-player';
import { autocompleteStory } from './stories/autocomplete';
import { avatarStory } from './stories/avatar';
import { badgeStory } from './stories/badge';
import { barChartStory } from './stories/bar-chart';
import { breadcrumbStory } from './stories/breadcrumb';
import { buttonStory } from './stories/button';
import { calendarStory } from './stories/calendar';
import { cardStory } from './stories/card';
import { carouselStory } from './stories/carousel';
import { chartBarStory } from './stories/chart-bar';
import { chartColumnStory } from './stories/chart-column';
import { chartLineStory } from './stories/chart-line';
import { checkboxStory } from './stories/checkbox';
import { checkboxGroupStory } from './stories/checkbox-group';
import { chipStory } from './stories/chip';
import { choiceCardStory } from './stories/choice-card';
import { codeBlockStory } from './stories/code-block';
import { collapsibleStory } from './stories/collapsible';
import { colorPickerStory } from './stories/color-picker';
import { columnChartStory } from './stories/column-chart';
import { comboboxStory } from './stories/combobox';
import { comboboxFieldStory } from './stories/combobox-field';
import { commandStory } from './stories/command';
import { contentsStory } from './stories/contents';
import { copyButtonStory } from './stories/copy-button';
import { createTextEditorStory } from './stories/create-text-editor';
import { dataListStory } from './stories/data-list';
import { dateInputStory } from './stories/date-input';
import { datePickerStory } from './stories/date-picker';
import { dateRangePickerStory } from './stories/date-range-picker';
import { dateTimePickerStory } from './stories/date-time-picker';
import { diagramStory } from './stories/diagram';
import { dialogStory } from './stories/dialog';
import { discardChangesStory } from './stories/discard-changes';
import { drawerStory } from './stories/drawer';
import { emailLetterStory } from './stories/email-letter';
import { emptyStory } from './stories/empty';
import { fieldStory } from './stories/field';
import { fieldsetStory } from './stories/fieldset';
import { fileDropzoneStory } from './stories/file-dropzone';
import { flagStory } from './stories/flag';
import { formStory } from './stories/form';
import { formFieldsStory } from './stories/form-fields';
import { hoverCardStory } from './stories/hover-card';
import { iconButtonStory } from './stories/icon-button';
import { iconTileStory } from './stories/icon-tile';
import { imageCropperStory } from './stories/image-cropper';
import { imageViewerStory } from './stories/image-viewer';
import { inputStory } from './stories/input';
import { inputGroupStory } from './stories/input-group';
import { kbdStory } from './stories/kbd';
import { lineChartStory } from './stories/line-chart';
import { linkOverlayStory } from './stories/link-overlay';
import { menuStory } from './stories/menu';
import { menubarStory } from './stories/menubar';
import { messageStory } from './stories/message';
import { meterStory } from './stories/meter';
import { navigationMenuStory } from './stories/navigation-menu';
import { numberInputStory } from './stories/number-input';
import { otpInputStory } from './stories/otp-input';
import { paginationStory } from './stories/pagination';
import { passwordInputStory } from './stories/password-input';
import { phoneInputStory } from './stories/phone-input';
import { popoverStory } from './stories/popover';
import { progressStory } from './stories/progress';
import { progressRingStory } from './stories/progress-ring';
import { radioStory } from './stories/radio';
import { radioGroupStory } from './stories/radio-group';
import { rowListStory } from './stories/row-list';
import { scrollAreaStory } from './stories/scroll-area';
import { scrollFadeStory } from './stories/scroll-fade';
import { segmentedControlStory } from './stories/segmented-control';
import { selectStory } from './stories/select';
import { selectFieldStory } from './stories/select-field';
import { separatorStory } from './stories/separator';
import { sidebarStory } from './stories/sidebar';
import { skeletonStory } from './stories/skeleton';
import { skipNavStory } from './stories/skip-nav';
import { sliderStory } from './stories/slider';
import { sortableStory } from './stories/sortable';
import { spinnerStory } from './stories/spinner';
import { statusStory } from './stories/status';
import { stepperStory } from './stories/stepper';
import { switchStory } from './stories/switch';
import { tableStory } from './stories/table';
import { tabsStory } from './stories/tabs';
import { textEditorStory } from './stories/text-editor';
import { textLinkStory } from './stories/text-link';
import { textareaStory } from './stories/textarea';
import { timeInputStory } from './stories/time-input';
import { toastStory } from './stories/toast';
import { toggleStory } from './stories/toggle';
import { toggleGroupStory } from './stories/toggle-group';
import { toolbarStory } from './stories/toolbar';
import { tooltipStory } from './stories/tooltip';
import { tourStory } from './stories/tour';
import { treeStory } from './stories/tree';
import { useFormStory } from './stories/use-form';
import { useFormDialogStory } from './stories/use-form-dialog';
import { categories } from './story';
import type { Category, StoryEntry } from './story';

/*
 * Every component of the kit with a page of its own, `/components/<slug>` (app/components/[slug]):
 * a story each in stories/, in the order the index and the list show them within a category.
 */
export const stories: readonly StoryEntry[] = [
  // Actions
  buttonStory,
  iconButtonStory,
  copyButtonStory,
  toggleStory,
  toggleGroupStory,
  toolbarStory,
  actionBarStory,
  textLinkStory,
  kbdStory,
  skipNavStory,
  // Inputs
  fieldStory,
  inputStory,
  inputGroupStory,
  textareaStory,
  textEditorStory,
  createTextEditorStory,
  passwordInputStory,
  phoneInputStory,
  numberInputStory,
  otpInputStory,
  selectStory,
  comboboxStory,
  comboboxFieldStory,
  autocompleteStory,
  checkboxStory,
  checkboxGroupStory,
  radioStory,
  radioGroupStory,
  switchStory,
  sliderStory,
  colorPickerStory,
  segmentedControlStory,
  chipStory,
  choiceCardStory,
  fieldsetStory,
  formStory,
  useFormStory,
  useFormDialogStory,
  formFieldsStory,
  selectFieldStory,
  fileDropzoneStory,
  imageCropperStory,
  // Dates
  datePickerStory,
  dateRangePickerStory,
  dateTimePickerStory,
  calendarStory,
  dateInputStory,
  timeInputStory,
  // Display
  badgeStory,
  statusStory,
  avatarStory,
  iconTileStory,
  codeBlockStory,
  audioPlayerStory,
  messageStory,
  flagStory,
  separatorStory,
  progressRingStory,
  // Data
  tableStory,
  rowListStory,
  dataListStory,
  treeStory,
  diagramStory,
  lineChartStory,
  columnChartStory,
  barChartStory,
  chartLineStory,
  chartColumnStory,
  chartBarStory,
  // Feedback
  alertStory,
  toastStory,
  emptyStory,
  spinnerStory,
  progressStory,
  meterStory,
  skeletonStory,
  // Overlays
  dialogStory,
  alertDialogStory,
  discardChangesStory,
  drawerStory,
  imageViewerStory,
  popoverStory,
  hoverCardStory,
  tooltipStory,
  menuStory,
  commandStory,
  tourStory,
  // Layout
  cardStory,
  accordionStory,
  collapsibleStory,
  scrollAreaStory,
  carouselStory,
  scrollFadeStory,
  linkOverlayStory,
  sortableStory,
  // Navigation
  tabsStory,
  breadcrumbStory,
  contentsStory,
  paginationStory,
  stepperStory,
  navigationMenuStory,
  menubarStory,
  sidebarStory,
  // Email
  emailLetterStory,
];

export function findStory(slug: string): StoryEntry | undefined {
  return stories.find((story) => story.slug === slug);
}

/** The stories by category, in the categories' order, the empty ones left out. */
export function storiesByCategory(list: readonly StoryEntry[] = stories) {
  return (Object.keys(categories) as Category[])
    .map((category) => ({
      category,
      title: categories[category],
      stories: list.filter((story) => story.category === category),
    }))
    .filter((group) => group.stories.length > 0);
}

export function componentHref(slug: string) {
  return `/components/${slug}`;
}
