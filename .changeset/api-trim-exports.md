---
'@jobber-space/api': patch
---

Two names are no longer exported, as no app uses them:

- `Answers`, the type of an operation's `response`: an app's declarations don't need it.
- `fieldsOf`, which the server makes a 400's `fields` with: code that checks before the API does builds its own.
