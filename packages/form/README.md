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
@import '@jobber-space/form/form.css';
```

Without Tailwind, the last two imports alone; with it, the tokens' utilities are the app's own `@theme` (the components'
README, "On Tailwind"). An app that draws the fields itself imports
`@jobber-space/form/required.css` in place of `form.css`.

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
whether the errors show yet or not: a wizard's "Next", a summary of what's left. The submit button stays enabled: one
disabled until the form is valid doesn't tell the person why, and a screen reader may not reach it; a submit shows each
field's error and takes the focus to the first.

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
The kit's fields mark their `Field` with `data-touched` and `data-dirty` to style by. A field of an app's own hands
`onBlur` to its control, or, made of several parts, spreads `useFieldRoot(binding)` (`@jobber-space/form/field-root`) on
its `Field`: focus going from one of its parts to another, or into its popup, isn't leaving it.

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

MIT.
