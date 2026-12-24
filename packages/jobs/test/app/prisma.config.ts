import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

import jobs from '@jobber-space/jobs/control';

export default definePrismaConfig({
  orm: ormConfig({
    contract: './contract.prisma',
    output: './generated',
    extensions: [jobs],
    db: { connection: process.env['DATABASE_URL']! },
  }),
});
