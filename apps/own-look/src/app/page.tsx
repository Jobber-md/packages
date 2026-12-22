import { Catalogue } from './catalogue';
import { Fields } from './fields';
import { Popups } from './popups';
import { ReaderCard } from './reader-card';
import { ReadingRoom } from './reading-room';
import { Writing } from './writing';

export default function Page() {
  return (
    <main>
      <ReadingRoom />
      <ReaderCard />
      <Catalogue />
      <Fields />
      <Popups />
      <Writing />
    </main>
  );
}
