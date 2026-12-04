# @jobber-space/form

Forms for React: `useForm` on [Standard Schema](https://standardschema.dev) (zod, valibot, arktype…), and fields built
from [`@jobber-space/components`](https://www.npmjs.com/package/@jobber-space/components). Part of
[web-kit](https://github.com/Jobber-md/web-kit), by Jobber Space SRL.

```sh
pnpm add @jobber-space/form @jobber-space/components
```

```css
@import 'tailwindcss';
@import '@jobber-space/components/theme.css';
@import '@jobber-space/form/form.css';
```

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
focus. What `onSubmit` returns (`{ ok: false, text, fields }`) shows under the fields by dotted path. A form in a
dialog takes `useFormDialog` (`@jobber-space/form/use-form-dialog`): closing it with changes asks first, and the next
opening starts clean.

The fields, each its own module under `@jobber-space/form/fields/`: `text-field`, `password-field`, `number-field`,
`otp-field`, `select-field`, `textarea-field`, `checkbox-field`, `switch-field`, `combobox-field` (one value, or several
as chips with `multiple`), `date-field`, `date-time-field` and `phone-field`. A group of fields under one path takes that
path's field and hands `subField(field, 'start')` to each of its own. MIT.
