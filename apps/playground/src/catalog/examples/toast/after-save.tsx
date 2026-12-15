'use client';

import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';

// An invented request, as a save to a server would take.
function save() {
  return new Promise<void>((done) => setTimeout(done, 800));
}

async function saveProfile() {
  await save();
  toast.success('Profile saved', { description: 'Your team sees the new name now.' });
}

export default function AfterSave() {
  return <Button onClick={saveProfile}>Save profile</Button>;
}
