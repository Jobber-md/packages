# @jobber-space/form

Forms for React: `useForm` on [Standard Schema](https://standardschema.dev) (zod, valibot, arktype…), and fields built
from [`@jobber-space/components`](https://www.npmjs.com/package/@jobber-space/components). Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/form @jobber-space/components
```

```css
@import 'tailwindcss';
@import '@jobber-space/components/styles.css';
@import '@jobber-space/form/required.css';
```

Without Tailwind, the last two imports alone; with it, the tokens' utilities are the app's own `@theme` (the components'
README, "On Tailwind"). `required.css` is what the fields need to work, and no look: that one is the app's ("The look of
the fields", below).

```tsx
import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

const form = useForm(SignInSchema, {
  defaults: { email: '' },
  onSubmit: (values) => signIn(values),
});
const pending = useFormStore(form, (state) => state.pending);

<Form {...form.props}>
  <TextField field={form.field('email')} label="Email" type="email" required />
  <Button {...form.submit} disabled={pending}>
    Sign in
  </Button>
</Form>;
```

Nothing is checked until the first submit, then the whole schema on every change; the first invalid field takes the
focus. A form where the person should see a rule as they go (a sign-in, a new password) takes `validate`: `'change'`
shows a field's errors once the person has changed it, `'blur'` once they have left it, and either checks the whole
schema from the start; `'submit'` is the default. After a submit, every field shows its own.

```tsx
const form = useForm(NewPasswordSchema, { defaults, validate: 'blur', onSubmit });
const valid = useFormStore(form, (state) => state.valid);
```

`valid` says the schema takes the values, no control holds text it refused and no refusal of the server still stands,
whether the errors show yet or not: a summary of what's left. The submit button stays enabled: one
disabled until the form is valid doesn't tell the person why, and a screen reader may not reach it; a submit shows each
field's error and takes the focus to the first.

A part of the form, a step's fields before the next one opens, is checked with `form.check(paths)`: as a submit checks
them all, and nothing is sent. Those paths show their errors from then on, the first wrong control on the screen takes the
focus, and it is `false` until they're valid. A group's or a list's path takes all that is under it. The other fields show
nothing yet, and what the server refused doesn't hold a part, as it doesn't hold a submit.

```tsx
<Stepper
  value={step}
  onValueChange={(next, details) => {
    if (next === 'company' && !form.check(['email', 'name'])) {
      details.cancel();
    } else {
      setStep(next);
    }
  }}
>
```

What `onSubmit` returns, an API client's or a Server Action's result as it is, refuses with a problem (RFC 9457):
`{ ok: false, error: { detail, fields } }`, as `@jobber-space/api`'s client gives it. Its `fields` show under the fields
by dotted path. A field that isn't on the screen (a closed section, another tab) keeps its refusal and shows it once it
is; `onError(problem, hidden)` gets the problem, typed as the result's own, whenever a refused field isn't on the
screen, with the paths no field shows now, to open where they are. An API client that throws on a refusal takes
`onThrow`, which makes the error a result; without it, or when it returns nothing, the error goes on to the caller.

```tsx
const form = useForm(ProfileSchema, {
  defaults,
  onSubmit: (values) => api.saveProfile(values),
  onThrow: (error) => (error instanceof ApiError ? error.result : undefined),
  onError: (problem, hidden) => {
    toast.error(problem.detail);

    if (hidden.some((path) => path.startsWith('address.'))) {
      setTab('address');
    }
  },
});
```

A form that says its refusal in place, not in a toast, reads the same problem from its store: `problem` is what `onError`
gets, at the same times, so `null` when the fields on the screen say it all. It stays while the person types, until the
next submit, a `reset` or a `saved`, and it doesn't count in `valid`.

```tsx
const problem = useFormStore(form, (state) => state.problem);

{
  problem ? <p role="alert">{problem.detail}</p> : null;
}
```

A field a server checks before the submit (a name already taken, a promo code) takes `useFieldCheck`
(`@jobber-space/form/use-field-check`). Its function returns a client's result as it is: refused, the `detail` shows under
the field until its value changes; taken, the result is `passed`.

```tsx
const address = useFieldCheck(form.field('address'), (value, signal) =>
  api.checkAddress(value, { signal }),
);

<TextField
  field={form.field('address')}
  label="Address"
  description={address.passed ? 'This address is free.' : 'Letters, digits and hyphens.'}
/>;
```

It asks once typing rests for `delay` milliseconds (300), whoever changed the value, and only about one that isn't empty,
that the schema takes and that isn't what the form started with: a record's own name is taken by itself. What the schema
refuses still shows when the form's `validate` says. `checking` is `true` while the check is on its way. A change stops it,
through `signal`, and so does a submit: the check never holds one, where the server decides and its answer takes the place
of the text. An error the function throws goes on, as any event handler's does; catch it and return nothing for a check
that may fail in silence.

With `delay: false` it asks only when `run` is called, by a button or as the field is left:

```tsx
const code = useFieldCheck(form.field('code'), (value) => api.checkCode(value), { delay: false });

<Button onClick={() => void code.run()} disabled={code.checking}>
  Check
</Button>;
{
  code.passed ? <OfferNote offer={code.passed.data} /> : null;
}
```

What an app refuses by itself goes through `form.refuse(path, text)`, which shows under the field in the same way, or with
`undefined` takes it away. What was refused before the form is on the page (a code from the address) goes in `refusals`, and
shows from the first render.

```tsx
const form = useForm(OrderSchema, {
  defaults: { code: fromAddress.code },
  refusals: { code: fromAddress.refusal },
  onSubmit,
});
```

A form that stays on the page after it is saved takes the values as its new starting point with `saved`. What the person
typed while the request was on its way stays, and the form is `changed`; `reset(values)` there would erase it.

```tsx
onSubmit: async (values, form) => {
  const result = await api.saveProfile(values);

  if (result.ok) {
    form.saved(values);
  }

  return result;
},
```

`onFieldChange` runs when the person changes a field, by the path the field writes, and never on `setValue` or
`reset`: a choice that clears another doesn't clear it when the form goes back to its defaults, and a listener that sets
a value doesn't set itself off.

```tsx
const form = useForm(CampaignSchema, {
  defaults,
  onSubmit,
  onFieldChange: { flow: (flow, form) => form.setValue('language', null) },
});
```

Each field knows where it stands: `useField` and `<form.Field>` give `touched` (the person has left it, or a field under
its path, since the form started or was reset) and `dirty` (its value differs from the starting point) beside `onBlur`.
The kit's fields mark their `Field` with `data-touched` and `data-dirty` to style by; an app's own do the same in
`FormField` ("A field of your own", below).

A form in a
dialog takes `useFormDialog` (`@jobber-space/form/use-form-dialog`): closing it with changes asks first, and the next
opening starts clean.

The fields, each its own module under `@jobber-space/form/fields/`: `text-field`, `password-field`, `number-field`,
`otp-field`, `select-field`, `textarea-field`, `checkbox-field`, `switch-field`, `combobox-field` (one value, or several
as chips with `multiple`), `date-field`, `date-time-field` and `phone-field`. A group of fields under one path takes that
path's field and hands `subField(field, 'start')` to each of its own. A group placed in different forms under different
paths, or over a path that holds more than it edits, takes `FieldRefs<Hours>`, a ref per key: `subFields(form.field('window'),
['days', 'from', 'to'])` where `window` also holds a `timeZone`, or a map written out of refs from anywhere in the form,
`{ days: form.field('openDays'), from: form.field('opens.at'), to: form.field('closes.at') }`. Each ref keeps its value's
type exactly, so a group still can't take a narrower one.

A list the person adds to, removes from and puts in order takes `useFieldList`. Each row has a `key`, React's, which stays
with it wherever it goes, and a `field` for `subField`, or for a field as it is where the list holds plain values
(`string[]`). What the form knows of a row goes with it: the server's refusal, a date typed half, whether it was left.

```tsx
const guests = useFieldList(form.field('guests'));

<FieldSet>
  {guests.rows.map((row) => (
    <div key={row.key}>
      <TextField field={subField(row.field, 'name')} label="Name" required />
      <Button onClick={() => guests.remove(row.key)}>Remove</Button>
    </div>
  ))}
  <FieldErrors errors={guests.errors} />
  <Button onClick={() => guests.append({ name: '' })}>Add a guest</Button>
</FieldSet>;
```

`append(value)` and `insert(index, value)` add a row, `remove(key)` takes one away, `move(key, index)` puts it at a place,
and `reorder(keys)` takes the whole order, as a `SortableList` gives it. Each runs the list's `onFieldChange` listener.
`errors` are the list's own ("Add a guest."). The component renders again when the rows change, not as the person types in
them: a row that shows one of its values reads it with `useField(subField(row.field, 'kind'))`, in a component of its own.
`dirty` still compares by place, so the rows after a removed one count as changed. A list written whole with `setValue`
keeps its rows' keys by place, and drops the refusals of the values it changes.

A `ComboboxField` takes ids or numbers, one (`null` for none) or with `multiple` a list of them as chips. Typing
narrows its options by their labels and keywords; `filter` says how (`'startsWith'`, a function of an option and the
text), or `false` for options a server searches: `onQueryChange` gets the text, and `loading` says "Loading…" at the
list's end until the results come. Those options keep the chosen ones among them, which the field shows by their
labels. Options that haven't come yet are `undefined`, a skeleton in the field's place, as in a `SelectField`.

```tsx
<ComboboxField
  field={form.field('city')}
  label="City"
  options={cities.items}
  filter={false}
  loading={cities.status === 'loading'}
  onQueryChange={cities.setQuery}
/>
```

A field reads `null` and `undefined` as empty and writes only what its path takes, so an API's optional values need no
mapping. A text field (`TextField`, `TextareaField`) takes `string`, `string | null` or `string | undefined`, and
`empty` says what an emptied input stores: `''` by default, or the path's none. A `NumberField` takes `number | null`
(`null` once emptied), `number | undefined` with `empty={undefined}`, or `number` alone with `empty="keep"`: erased, the
form keeps its last number, and the field shows an error ("Enter a number.", or `requiredText`) that holds the submit
until a number is typed, so Enter can't send a number the person no longer sees. `CheckboxField` and `SwitchField` take
`boolean | undefined`, a value with a default in the schema, unset showing as off. A path a field can't write to, a
select's `'a' | 'b'` given to a text field, is a type error.

A `SelectField` takes ids, numbers or yes and no (`string`, `number`, `boolean`), with `null` or unset for none, its
options checked against the path's value; `emptyLabel` adds the choice of `null` where the path takes it. With
`multiple` its path is a list of them; a path of one value can't take `multiple`, and a list can't do without it.
Options an app fetches are `undefined` until they come: a skeleton stands in for the select, and the value is kept.
An option takes a `description`, a line under its label in the list, and `disabled`, shown but not to be chosen.

```tsx
<SelectField field={form.field('weekday')} label="Day" options={weekdays} emptyLabel="Any day" />
<SelectField multiple field={form.field('weekdays')} label="Days" options={weekdays} placeholder="Choose days" />
<SelectField field={form.field('team')} label="Team" options={teams.data} />
<TextField field={form.field('nickname')} label="Nickname" empty={null} />
<NumberField field={form.field('seats')} label="Seats" min={1} empty="keep" required />
```

## The look of the fields

A field is made of the components, so it looks as the app's `Field`, `Input` or `Select` does. What a field alone has is
marked, for the app's CSS to find:

| Selector                                                     | What it is                                        |
| ------------------------------------------------------------ | ------------------------------------------------- |
| `[data-slot='field'][data-form-part='switch']`               | `SwitchField`: a row, the words, then the switch  |
| `[data-slot='number-input'][data-form-part='number']`        | `NumberField`'s input, which may be short         |
| `[data-slot='form-checkbox-row']`                            | `CheckboxField`: the box beside its words         |
| `[data-slot='checkbox'][data-form-part='checkbox']`          | its box                                           |
| `[data-slot='form-checkbox-text']`                           | its words: the label and the description          |
| `[data-slot='field-label'][data-form-part='checkbox-label']` | its label, a sentence rather than a field's title |

Without a rule for `form-checkbox-row` the box stands above its label, so an app with a `CheckboxField` writes at least
that one:

```css
@layer components {
  [data-slot='form-checkbox-row'] {
    display: flex;
    align-items: flex-start;
    gap: 0.625rem;
  }
}
```

## A field of your own

The fields above are made of `FormField` and the components, and nothing else: a control they don't cover, or an order of
the parts they don't have, is a field an app writes the same way.

```tsx
import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { FormField } from '@jobber-space/form/form-field';
import type { FieldRef } from '@jobber-space/form/use-form';

interface RadioFieldProps<V extends string> {
  field: FieldRef<V | null>;
  label: ReactNode;
  options: readonly { value: NoInfer<V>; label: string }[];
  description?: ReactNode;
}

function RadioField<V extends string>({ field, label, options, description }: RadioFieldProps<V>) {
  return (
    <FormField field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <RadioGroup value={value} onValueChange={(next) => onValueChange(next as V | null)}>
            {options.map((option) => (
              <label key={option.value}>
                <Radio value={option.value} />
                {option.label}
              </label>
            ))}
          </RadioGroup>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

<RadioField field={form.field('contact')} label="How should we reach you?" options={contacts} />;
```

- **`FormField`** is a `Field` bound to a path: its name, `invalid`, `data-touched` and `data-dirty`. It tells the form
  when the person has left the whole field: focus going from one of its parts to another, or into its popup, isn't
  leaving it. It takes the `Field`'s other props, `orientation`, `disabled`, `className`.
- **Its child** is a function of the binding: the value, the errors, already chosen by when they should show, and
  `onValueChange`, for the person's change. The parts and their order are the app's.
- **The component inside** gets `aria-invalid` from the `Field`, by which a refused submit finds the first field to focus.
  A native control joins it through `FieldControl`; a button standing for a field takes `data-invalid` itself.
- **`FieldRef<V>`** takes exactly the path's type. A field that reads more than it writes adds `Writes`:
  `field: FieldRef<V> & Writes<V, string>` takes a `string | null` and refuses `'a' | 'b'`.

A field used once needs no component of its own: `<FormField field={form.field('contact')}>` stands in the form as it is.

Where the root can't be a `FormField`, its parts are there apart: `useField(field)` is the binding (`<form.Field>` gives
the same to its child), and `useFieldRoot(binding)` (`@jobber-space/form/field-root`) goes on the `Field`, or `onBlur` on a
control of one part. Without either, `touched` stays false and `validate: 'blur'` shows the errors only after a submit.

### A control that can refuse what is typed

A date typed half or an erased number isn't a value, so the form keeps the last one, which the person no longer sees.
`useControlIssue(field)` gives a function that tells the form: with a `message` it shows as the field's error at once
and holds the submit, with `undefined` it is gone. `useControlRefused(field)` says whether one stands, for a control
that would otherwise show the kept value again. A `reset` drops it, and so does the field when it leaves the screen.

```tsx
import { NumberInput } from '@jobber-space/components/number-input';
import { useControlIssue, useControlRefused } from '@jobber-space/form/use-form';

/** A port, written with no group separator: 5060, not 5,060. */
function PortField({ field, label }: { field: FieldRef<number>; label: ReactNode }) {
  const refuse = useControlIssue(field);
  const erased = useControlRefused(field);

  return (
    <FormField field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <NumberInput
            value={erased ? null : value}
            onValueChange={(next) => {
              refuse(next === null ? { message: 'Enter a port.' } : undefined);

              if (next !== null) {
                onValueChange(next);
              }
            }}
            min={1}
            max={65535}
            format={{ useGrouping: false }}
          />
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}
```

A control may also keep what is no value: the text it refused, or a time typed before its day. A `reset` that leaves the
value as it was doesn't reach it, so `useControlResets(field)` gives a number such a reset changes: as the control's
`key`, it makes a new one with nothing typed in it.

A control that says why it refuses hands its own text over, as the date pickers do:
`onErrorChange={(message) => refuse(message === null ? undefined : { message })}`.

MIT.
