import type { PostgresOptionsBase } from '@prisma/orm-postgres/runtime';

import type { Query } from './query.js';

/*
 * The package as the app's Prisma client knows it. An app's contract names the extensions it was
 * emitted with (control.ts), and the client refuses one it wasn't given. It adds nothing to the
 * client: the queue goes by the `query` it is given, which `queryOn` makes of the client.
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

/** What the queue needs of a Prisma client, or of a transaction: any contract's has it. */
export interface PrismaExecutor {
  readonly raw: {
    readonly sql: (
      strings: TemplateStringsArray,
      ...values: (string | number)[]
    ) => {
      returnsRow(columns: { readonly row: 'pg/text@1' }): { build(): unknown };
    };
  };
  query(plan: never): PromiseLike<readonly unknown[]>;
}

/**
 * The `query` of `newJobs` on a Prisma client, or on a transaction for one call. Given a function, it
 * asks that for each statement: the open transaction where the app keeps one, the client otherwise.
 */
export const queryOn =
  (executor: PrismaExecutor | (() => PrismaExecutor)): Query =>
  async (text, values) => {
    const on = typeof executor === 'function' ? executor() : executor;
    // Prisma's raw SQL is a template: its strings are what lies between the placeholders.
    const strings = text.split(/\$\d+/);

    const plan = on.raw
      .sql(Object.assign(strings, { raw: strings }), ...values)
      .returnsRow({ row: 'pg/text@1' })
      .build();

    // The plan is this executor's own, whose type is lost with its contract's.
    return (await on.query(plan as never)) as readonly { readonly row: string }[];
  };

export default jobs;
