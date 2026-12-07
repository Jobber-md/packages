---
'@jobber-space/components': patch
---

Tour: `useTour(steps, options)` runs a tour from its steps as data (`{ id, target, modal? }`, `TourStep`): it keeps
which step and whether it is open, finds each step's element by its selector (`useTourAnchor`), waits for it while it
streams in and skips the step when it never comes. `<Tour {...tour.props}>` takes what it returns; `tour.index`,
`tour.count`, `tour.step` and `tour.last` are for the step's texts. `TourOutcome` is exported too.
