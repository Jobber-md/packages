---
'@jobber-space/components': patch
---

The fields are written in plain CSS (`docs/plain-css-proposal.md`, step 3): Input, Textarea, InputGroup, NumberInput,
PasswordInput, PhoneInput, OTPInput, Field, FieldSet, Form, Checkbox, Radio and their groups, ChoiceCard, Switch,
Slider, DateInput and TimeInput. Their files hold no `@apply`, and look and behave as before. A Switch in a
left-to-right part of a right-to-left page now slides its thumb the right way. Nothing changes for an app.
