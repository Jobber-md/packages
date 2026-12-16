---
'@jobber-space/components': patch
---

The rest of the components can be set from outside, as the controls, the popups and the tables are, so every component now
has its variables. Nothing looks different until an app sets something.

- **Dates.** `--calendar-*` sets a day's size by `size` (`--calendar-day-size-sm`), its corners and colours
  (`--calendar-day-selected-bg`, `--calendar-range-bg`), the weekdays, the month's name and the buttons;
  `--date-input-*` a typed date's parts. The presets beside a range's months are a popup's rows (`--popup-item-*`).
- **Charts and Diagram.** `--chart-*` sets the type, the grid and the marks (`--chart-height`, `--chart-column-radius`,
  `--chart-bar-track-size`), `--diagram-*` the grid, the ports, the edges and the minimap.
- **Media.** AudioPlayer, Carousel, ImageViewer, ImageCropper, ColorPicker, FileDropzone and Avatar.
- **Feedback.** Alert, Toast, Empty, Status, Progress, Meter, ProgressRing, Message, Skeleton and Spinner.
- **Structure and navigation.** Toolbar, NavigationMenu, Menubar, ActionBar, Tree, Accordion, Contents, Field, CodeBlock,
  IconTile, Kbd, ChoiceCard and the small ones.
- **Sizes of an app's own** for Avatar, Calendar, IconTile, ProgressRing and Status: `avatarSize`, `calendarSize`,
  `iconTileSize`, `progressRingSize` and `statusSize` in `ThemeExtensions`.
- **What else follows a family now.** A date's and a code's boxes take `--input-*` (an OTP's border, fill and text), an
  ImageCropper's zoom `--slider-*`, a Diagram's controls `--toolbar-*`, a date picker's error `--field-error-*`.
- A calendar's own `--cell-size`, never documented, is `--ui-calendar-day-size`: an app that set it sets
  `--calendar-day-size`.
