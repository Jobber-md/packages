import { accordionStory } from './stories/accordion';
import { actionBarStory } from './stories/action-bar';
import { alertStory } from './stories/alert';
import { alertDialogStory } from './stories/alert-dialog';
import { autocompleteStory } from './stories/autocomplete';
import { avatarStory } from './stories/avatar';
import { badgeStory } from './stories/badge';
import { breadcrumbStory } from './stories/breadcrumb';
import { buttonStory } from './stories/button';
import { calendarStory } from './stories/calendar';
import { canvasStory } from './stories/canvas';
import { cardStory } from './stories/card';
import { chartBarStory } from './stories/chart-bar';
import { chartLineStory } from './stories/chart-line';
import { checkboxStory } from './stories/checkbox';
import { checkboxGroupStory } from './stories/checkbox-group';
import { chipStory } from './stories/chip';
import { choiceCardStory } from './stories/choice-card';
import { collapsibleStory } from './stories/collapsible';
import { comboboxStory } from './stories/combobox';
import { commandStory } from './stories/command';
import { dataListStory } from './stories/data-list';
import { dateInputStory } from './stories/date-input';
import { datePickerStory } from './stories/date-picker';
import { dateRangePickerStory } from './stories/date-range-picker';
import { dateTimePickerStory } from './stories/date-time-picker';
import { dialogStory } from './stories/dialog';
import { disabledReasonStory } from './stories/disabled-reason';
import { drawerStory } from './stories/drawer';
import { emptyStory } from './stories/empty';
import { fieldStory } from './stories/field';
import { fieldsetStory } from './stories/fieldset';
import { fileDropzoneStory } from './stories/file-dropzone';
import { formStory } from './stories/form';
import { frameStory } from './stories/frame';
import { gradientMeshStory } from './stories/gradient-mesh';
import { hoverCardStory } from './stories/hover-card';
import { iconButtonStory } from './stories/icon-button';
import { iconStackStory } from './stories/icon-stack';
import { iconTileStory } from './stories/icon-tile';
import { imageCropperStory } from './stories/image-cropper';
import { inputStory } from './stories/input';
import { inputGroupStory } from './stories/input-group';
import { kbdStory } from './stories/kbd';
import { linkOverlayStory } from './stories/link-overlay';
import { menuStory } from './stories/menu';
import { menubarStory } from './stories/menubar';
import { meterStory } from './stories/meter';
import { navigationMenuStory } from './stories/navigation-menu';
import { numberFieldStory } from './stories/number-field';
import { otpInputStory } from './stories/otp-input';
import { pageColumnsStory } from './stories/page-columns';
import { pageHeaderStory } from './stories/page-header';
import { paginationStory } from './stories/pagination';
import { passwordInputStory } from './stories/password-input';
import { popoverStory } from './stories/popover';
import { progressStory } from './stories/progress';
import { progressRingStory } from './stories/progress-ring';
import { radioStory } from './stories/radio';
import { radioGroupStory } from './stories/radio-group';
import { rowListStory } from './stories/row-list';
import { rowMenuStory } from './stories/row-menu';
import { scrollAreaStory } from './stories/scroll-area';
import { scrollFadeStory } from './stories/scroll-fade';
import { segmentedControlStory } from './stories/segmented-control';
import { selectStory } from './stories/select';
import { separatorStory } from './stories/separator';
import { sidebarStory } from './stories/sidebar';
import { skeletonStory } from './stories/skeleton';
import { skipNavStory } from './stories/skip-nav';
import { sliderStory } from './stories/slider';
import { sortableStory } from './stories/sortable';
import { spinnerStory } from './stories/spinner';
import { statusStory } from './stories/status';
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
  toggleStory,
  toggleGroupStory,
  toolbarStory,
  actionBarStory,
  rowMenuStory,
  textLinkStory,
  disabledReasonStory,
  kbdStory,
  skipNavStory,
  // Inputs
  fieldStory,
  inputStory,
  inputGroupStory,
  textareaStory,
  textEditorStory,
  passwordInputStory,
  numberFieldStory,
  otpInputStory,
  selectStory,
  comboboxStory,
  autocompleteStory,
  checkboxStory,
  checkboxGroupStory,
  radioStory,
  radioGroupStory,
  switchStory,
  sliderStory,
  segmentedControlStory,
  chipStory,
  choiceCardStory,
  fieldsetStory,
  formStory,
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
  iconStackStory,
  separatorStory,
  progressRingStory,
  gradientMeshStory,
  // Data
  tableStory,
  rowListStory,
  dataListStory,
  treeStory,
  chartLineStory,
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
  drawerStory,
  popoverStory,
  hoverCardStory,
  tooltipStory,
  menuStory,
  commandStory,
  tourStory,
  // Layout
  cardStory,
  frameStory,
  pageHeaderStory,
  pageColumnsStory,
  accordionStory,
  collapsibleStory,
  scrollAreaStory,
  scrollFadeStory,
  linkOverlayStory,
  sortableStory,
  canvasStory,
  // Navigation
  tabsStory,
  breadcrumbStory,
  paginationStory,
  navigationMenuStory,
  menubarStory,
  sidebarStory,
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
