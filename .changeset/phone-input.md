---
'@jobber-space/components': patch
---

`PhoneInput` (`@jobber-space/components/phone-input`): a phone number with its country on libphonenumber-js. The value is E.164, what shows is the national number grouped as its country writes it, with a mobile number of the country as the placeholder; the country is picked from a searchable list (by name, code or calling code) or read off a typed or pasted `+…`; a key that would make the number too long is refused, and leaving it with a number its country has none like marks it invalid (`onInvalidChange`). `Flag` (`@jobber-space/components/flag`): a country's flag from country-flag-icons, loaded in one chunk the first time a page shows one. `Select` gains `SelectInput` and `SelectEmpty` (a search over the list) and an `icon` on `SelectItem`; an `InputGroup` turns red with its input's `aria-invalid`.
