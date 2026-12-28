---
'@jobber-space/form': patch
---

`useFieldCheck(form.field('address'), check)` (`@jobber-space/form/use-field-check`), a new hook, checks a field on a server before the submit: a name already taken, a promo code. It asks once typing rests (`delay`, 300 ms), only about a changed value that the schema takes, and stops the check on its way when the value changes or the form is sent. `check` returns a client's result as it is: refused, its `detail` shows under the field until the value changes; taken, it is `passed`. `checking` says that it is on its way, `run` checks at once, and with `delay: false` only `run` does. It takes the place of a timer, an `AbortController` and a compare written around `form.refuse`, which stays for what an app refuses by itself.
