import type { PostgresOptionsBase } from '@prisma/orm-postgres/runtime';

/*
 * The package as the app's Prisma client knows it. An app's contract names the extensions it was
 * emitted with (control.ts), and the client refuses one it wasn't given. It adds nothing to the
 * client: the queue goes by the `query` it is given.
 */

type Extension = NonNullable<PostgresOptionsBase['extensions']>[number];

/** For `extensions` of the app's client, `postgres({ … })`. */
const jobs: Extension = {
  kind: 'extension',
  id: 'jobs',
  // The client goes by the id alone; the real one is in control.ts, which may read the disk.
  version: '0',
  familyId: 'sql',
  targetId: 'postgres',
  codecs: () => [],
  create: () => ({ familyId: 'sql', targetId: 'postgres' }),
};

export default jobs;
