---
'@jobber-space/form': patch
---

A form keeps the refusal its fields don't show, so it can stay in the form with no state of the app's own: `useFormStore(form, (state) => state.problem)` is the problem `onError` gets, typed as the result's own, until the next submit, a `reset` or a `saved`. `form.refuse(path, text)`, also given to `onSubmit` and to `onFieldChange`'s listeners, shows a refusal of a check made outside a submit (a promo code) under its field until the value changes, and doesn't hold the submit; `useForm`'s `refusals` option gives those that stand before the first render.
