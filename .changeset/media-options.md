---
'@jobber-space/components': patch
---

AudioPlayer and ImageViewer for more than one screen:

- `AudioPlayer` takes its waveform ready: `waveform={peaks}` (bars from 0 to 1, as a server computed them once), so the file isn't downloaded a second time to read it. `size="compact"` is play, the waveform and the time in a row (a voice message); `appearance="bare"` drops the card (inside a bubble). The card's padding is a variable a project may set (`--audio-player-padding`). The speed and the volume are written in `locale` (the LocaleProvider's by default).
- `ImageViewer` takes `actions`, buttons of the app's own in its bar for the image on show (download, share, delete); `index` with `onIndexChange` to hold the image on show (an address that names it); and `colorScheme` (`dark` by default, or `light`).
