---
'@jobber-space/components': patch
---

`Message`, `MessageHeader`, `MessageBubble`, `MessageFooter` (`@jobber-space/components/message`): a conversation line by line (a call's transcript, a chat, a test run's replies); the list around them is the app's (`<Message render={<li />}>` in an `<ol>`). The other side's messages at the start, one's own at the end (`align="end"`), a note of the system in the middle (`tone="muted"`); the sender over the first message of a run, a little apart from the run before. A bubble that is a button plays its line (`render`), and `current` rings the line being played (`aria-current`). The bubble's radius and padding are variables a project may set (`--message-bubble-radius`, `--message-bubble-padding`). No hooks: server components render it.
