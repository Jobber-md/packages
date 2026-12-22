import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@jobber-space/components/autocomplete';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@jobber-space/components/combobox';
import { DateInput } from '@jobber-space/components/date-input';
import { DatePicker } from '@jobber-space/components/date-picker';
import { DateRangePicker } from '@jobber-space/components/date-range-picker';
import { DateTimePicker } from '@jobber-space/components/date-time-picker';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';
import { NumberInput } from '@jobber-space/components/number-input';
import { OTPInput } from '@jobber-space/components/otp-input';
import { PasswordInput } from '@jobber-space/components/password-input';
import { PhoneInput } from '@jobber-space/components/phone-input';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@jobber-space/components/select';
import { TimeInput } from '@jobber-space/components/time-input';

const branches = [
  { value: 'harbour', label: 'Harbour branch' },
  { value: 'hill', label: 'Hill branch' },
  { value: 'station', label: 'Station branch' },
];

const subjects = ['Atlases', 'Botany', 'Cookery', 'Diaries', 'Letters', 'Maps', 'Poetry', 'Travel'];

/** A form for a reader's card: every field of the kit, drawn by fields.css alone. */
export function Fields() {
  return (
    <section aria-label="Application">
      <h2>Application</h2>
      <FieldGroup>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input size="headline" defaultValue="Ana Example" />
          <FieldDescription>As it goes on the card.</FieldDescription>
        </Field>
        <Field orientation="ledger" invalid>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue="ana@example" />
          <FieldError match={true}>An address ends in a domain.</FieldError>
        </Field>
        <Field orientation="ledger" disabled>
          <FieldLabel>Card number</FieldLabel>
          <Input defaultValue="0042" />
        </Field>
        <Field>
          <FieldLabel>Branch</FieldLabel>
          <Select items={branches} defaultValue="harbour">
            <SelectTrigger />
            <SelectContent>
              {branches.map((branch) => (
                <SelectItem key={branch.value} value={branch.value}>
                  {branch.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Favourite subject</FieldLabel>
          <Combobox items={subjects} defaultValue="Maps">
            <ComboboxInput showClear />
            <ComboboxContent>
              <ComboboxEmpty>No such shelf.</ComboboxEmpty>
              <ComboboxList>
                {subjects.map((subject) => (
                  <ComboboxItem key={subject} value={subject}>
                    {subject}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Combobox items={subjects} multiple defaultValue={['Atlases', 'Letters']}>
          <ComboboxChips>
            <ComboboxChip value="Atlases" removeLabel="Remove Atlases">
              Atlases
            </ComboboxChip>
            <ComboboxChip value="Letters" removeLabel="Remove Letters">
              Letters
            </ComboboxChip>
            <ComboboxInput aria-label="Other subjects" />
          </ComboboxChips>
        </Combobox>
        <Autocomplete items={subjects}>
          <AutocompleteInput aria-label="Shelf" placeholder="Shelf" showTrigger />
          <AutocompleteContent>
            <AutocompleteList>
              {subjects.map((subject) => (
                <AutocompleteItem key={subject} value={subject}>
                  {subject}
                </AutocompleteItem>
              ))}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
        <InputGroup surface="ledger">
          <InputGroupAddon>No.</InputGroupAddon>
          <InputGroupInput aria-label="Shelf mark" defaultValue="B 12" />
          <InputGroupButton aria-label="Clear the shelf mark">clear</InputGroupButton>
        </InputGroup>
        <NumberInput aria-label="Books at once" defaultValue={3} min={1} max={9} />
        <PasswordInput aria-label="Password" defaultValue="paper and ink" />
        <PhoneInput aria-label="Phone" defaultCountry="MD" />
        <OTPInput aria-label="Code" maxLength={6} groups={[3, 3]} />
        <DateInput aria-label="Born" defaultValue="1990-04-12" locale="en-GB" />
        <TimeInput aria-label="Comes at" defaultValue="09:30" locale="en-GB" />
        <DatePicker aria-label="Joins on" defaultValue="2026-11-12" locale="en-GB" />
        <DateTimePicker aria-label="Visits at" defaultValue="2026-11-12T09:30" locale="en-GB" />
        <DateRangePicker trigger="button" locale="en-GB" />
        <SegmentedControl aria-label="Cover" defaultValue="cloth">
          <SegmentedControlIndicator />
          <SegmentedControlItem value="cloth">Cloth</SegmentedControlItem>
          <SegmentedControlItem value="paper">Paper</SegmentedControlItem>
          <SegmentedControlItem value="leather">Leather</SegmentedControlItem>
        </SegmentedControl>
      </FieldGroup>
    </section>
  );
}
