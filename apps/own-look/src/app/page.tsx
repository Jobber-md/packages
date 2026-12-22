import { Catalogue } from './catalogue';
import { Fields } from './fields';
import { ReaderCard } from './reader-card';
import { ReadingRoom } from './reading-room';

export default function Page() {
  return (
    <main>
      <ReadingRoom />
      <ReaderCard />
      <Catalogue />
      <Fields />
    </main>
  );
}
