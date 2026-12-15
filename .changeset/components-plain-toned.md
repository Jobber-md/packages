---
'@jobber-space/components': patch
---

Button, Badge, Alert, Status and IconTile are written in plain CSS (`docs/plain-css-proposal.md`, step 3): their
files hold declarations and selectors, no `@apply`, and look and behave as before. The kit's buttons and badges take
the keyboard's ring and the touch target from one rule each, in `focus-ring.css` and `tap-target.css`. Nothing changes
for an app.
