---
'@jobber-space/components': patch
---

Select and PhoneInput draw their look from CSS in `@layer components` (`theme.css` brings it), on the control, popup
and list utilities, and add no classes of their own: a `className` on any of their parts reaches the element as it is.
SelectTrigger writes `data-size`, and SelectValue `data-none` while the null option ("All …") is chosen. PhoneInput's
root, country button and country field take slots of their own (`phone-input`, `phone-input-country`,
`phone-input-country-field`), no longer InputGroup's and Select's, so a style for a Select's trigger doesn't reach its
country button. `selectVariants` and `phoneInputVariants` list the sizes.
