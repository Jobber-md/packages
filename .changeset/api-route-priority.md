---
'@jobber-space/api': patch
---

A path is matched segment by segment from the left, an exact segment before a param at each, however many params follow. Two modules may now have paths of one shape when a param's schema refuses the other's exact segment (`/users/:user` of a UUID and `/users/export`); only paths that may truly be one address refuse to join.
