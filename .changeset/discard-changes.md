---
'@jobber-space/components': patch
---

`@jobber-space/components/discard-changes`: asking before unsaved changes are lost, on the alert dialog's `createConfirm`. `useDiscardGuard(changed)` wraps a dialog's `onOpenChange`: with changes, Escape, a press outside, Cancel and the close button ask "Discard changes?" first, as a dialog stacked over the form. `useLeaveGuard(changed, { stays })` holds back a link to another page of the app until "Leave this page?" is answered, then follows it. Both ask with the browser's own question before a reload. `DiscardChangesDialog` is the question, its texts English props.
