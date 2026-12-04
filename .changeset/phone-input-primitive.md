---
'@jobber-space/components': patch
---

`PhoneInput` is a primitive of its own now (`phoneInput`, `definePrimitive`), its behaviour unchanged: a controller (`createPhoneInputController`: `setValue` with an E.164, `setCountry`, `getValue`, `getCountry`) sets it from code, and an agent through ui-sdk's bridge calls the same `setValue` and `setCountry`. `onValueChange` gets, after the value, its details: why it changed (`input`, `paste`, `item-press`, `imperative`) and the event.
