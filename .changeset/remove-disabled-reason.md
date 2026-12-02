---
'@jobber-space/components': patch
---

`@jobber-space/components/disabled-reason` is gone. A button that can't run now says why in a `Tooltip`; a menu item, with `MenuItem`'s new `disabledReason`. A button disabled with `focusableWhenDisabled` now keeps the pointer, so its tooltip opens on hover, and a tooltip wraps at 18rem. To move over:

- `DisabledReason` + `DisabledReasonTrigger` + `DisabledReasonContent` → `<Tooltip type={disabled ? 'description' : 'label'}><TooltipTrigger render={<Button disabled={disabled} focusableWhenDisabled />}>…</TooltipTrigger>{disabled && <TooltipContent>{reason}</TooltipContent>}</Tooltip>`
- `DisabledReasonLabel` (an icon button's label while it can run) → the same `TooltipContent`, its text `disabled ? reason : label`
- `DisabledReason` around a `MenuItem` with `DisabledReasonText` → `<MenuItem disabled={disabled} disabledReason={reason}>`
