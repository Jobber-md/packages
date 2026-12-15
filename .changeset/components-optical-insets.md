---
'@jobber-space/components': patch
---

Icons and nested corners sit where the eye expects them. An icon beside a Button's text has the same room at its side as
above and below it: it stands 4px closer to the edge, on either side, and the gap to the text stays as it was, so a
button with an icon is 4px narrower. `--card-inner-radius` is at least half of the card's radius: it was 0 at every
padding of the default theme, so what used it was square. A Toolbar's buttons, toggles, links and inputs round
concentrically with its frame (4px in the default theme, 6px before).
