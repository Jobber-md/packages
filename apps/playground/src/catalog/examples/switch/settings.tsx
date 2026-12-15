'use client';

import { useState } from 'react';

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@jobber-space/components/field';
import { Switch } from '@jobber-space/components/switch';
import { toast } from '@jobber-space/components/toast';

// A switch takes effect at once: an app saves the setting here, with no button to press.
function save(name: string, on: boolean) {
  toast.success(`${name} ${on ? 'on' : 'off'}`);
}

export default function Settings() {
  const [digest, setDigest] = useState(true);
  const [mentions, setMentions] = useState(false);

  return (
    <FieldGroup className="w-96">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Daily digest</FieldLabel>
          <FieldDescription>A summary of the day's tickets at 6 pm.</FieldDescription>
        </FieldContent>
        <Switch
          checked={digest}
          onCheckedChange={(on) => {
            setDigest(on);
            save('Daily digest', on);
          }}
        />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Mentions</FieldLabel>
          <FieldDescription>An email when someone mentions you in a note.</FieldDescription>
        </FieldContent>
        <Switch
          checked={mentions}
          onCheckedChange={(on) => {
            setMentions(on);
            save('Mentions', on);
          }}
        />
      </Field>
    </FieldGroup>
  );
}
