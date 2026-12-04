---
'@jobber-space/components': patch
---

`AudioPlayer` (`@jobber-space/components/audio-player`): a recording's player on the browser's `<audio>`, from an address or a file (`Blob`). A waveform read off the file to seek over (a slider a screen reader hears as "1:05 of 3:20"), play and pause, skips back and forward, the time, the speed (a menu; `speed`, `defaultSpeed`, `onSpeedChange`) and the volume (on hover over its button, which mutes). Space, ← → (with Shift, further) and M work from any of its controls; one recording plays at a time on a page; `onTimeChange` and a handle (`seekAndPlay`, `play`, `pause`) tie it to a transcript. Its texts are English props.
