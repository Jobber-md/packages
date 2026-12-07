---
'@jobber-space/form': patch
---

Fields take the optional values of an API: `TextField` and `TextareaField` a path of `string | null` or
`string | undefined`, with `empty` for what an emptied input stores (`''` by default); `NumberField` `number | null`,
`number | undefined` (`empty={undefined}`) or `number` alone (`empty="keep"`: erased, it keeps the last number and
shows an error, `requiredText`, that holds the submit until a number is typed); `CheckboxField` and `SwitchField`
`boolean | undefined`. A field never writes what its path doesn't take: a select's values given to a text field are a
type error (`Writes<Value, Written>` in `use-form`).
