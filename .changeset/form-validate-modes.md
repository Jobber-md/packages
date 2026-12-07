---
'@jobber-space/form': patch
---

useForm: `validate: 'change' | 'blur' | 'submit'` checks the schema from the start, a field showing its errors once
the person has changed it or left it (`'submit'`, the default, waits for the first submit as before), and the form's
state has `valid`: the schema takes the values, no control holds refused text and no server refusal stands. The submit
button stays enabled: the submit is what says what's wrong.
