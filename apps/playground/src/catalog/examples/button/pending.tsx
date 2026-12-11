'use client';

import { Button } from '@jobber-space/components/button';

// Two seconds of an invented request, as a save to a server would take.
function save() {
  return new Promise<void>((done) => setTimeout(done, 2000));
}

export default function Pending() {
  return <Button onClick={save}>Save changes</Button>;
}
