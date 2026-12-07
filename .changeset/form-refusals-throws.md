---
'@jobber-space/form': patch
---

useForm: a server refusal for a field that isn't on the screen (a closed section, another tab) is kept and shows once
the field mounts, and `onError(text, hidden)` now runs whenever a refused field isn't on the screen, with the paths no
field shows. A save that goes through drops the refusals kept. `onThrow(error)` makes an error `onSubmit` throws a
result (an API client that throws on a refusal); without it, or when it returns nothing, the error goes on to the caller.
