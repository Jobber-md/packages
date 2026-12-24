import { readdirSync, readFileSync } from 'node:fs';

import type { PostgresConfigOptions } from '@prisma/orm-postgres/config';
import { contractSpaceFromJson } from '@prisma/orm-postgres/migration-tools/spaces';

/*
 * The package as a Prisma 8 extension: the table's contract and its migrations, which the prisma
 * CLI applies with the app's own. Only an app's prisma.config.ts imports this; the queue itself
 * needs no Prisma to run. The files are read, not imported: they lie outside `src`, and a new
 * migration is found with nothing to add here.
 */

type Extension = NonNullable<PostgresConfigOptions['extensions']>[number];

const MIGRATIONS = new URL('../migrations/', import.meta.url);

const read = (path: string, from = MIGRATIONS): unknown =>
  JSON.parse(readFileSync(new URL(path, from), 'utf8'));

const contractAt = (hash: string): unknown => read(`snapshots/${hash}/contract.json`);

/** By name, which begins with the time each was planned: the last one leads to the head. */
const migrations = readdirSync(new URL('app/', MIGRATIONS), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .toSorted()
  .map((dirName) => {
    const metadata = read(`app/${dirName}/migration.json`) as { readonly to: string };

    return {
      dirName,
      metadata,
      ops: read(`app/${dirName}/ops.json`),
      endContractJson: contractAt(metadata.to),
    };
  });

const head = migrations.at(-1)!.metadata.to;

const { version } = read('../package.json') as { readonly version: string };

/** For `extensions` in an app's prisma.config.ts. */
const jobs: Extension = {
  kind: 'extension',
  id: 'jobs',
  version,
  familyId: 'sql',
  targetId: 'postgres',
  contractSpace: contractSpaceFromJson({
    spaceId: 'jobs',
    contractJson: contractAt(head),
    migrations,
    headRef: { formatVersion: 1, hash: head, invariants: [] },
  }),
  create: () => ({ familyId: 'sql', targetId: 'postgres' }),
};

export default jobs;
