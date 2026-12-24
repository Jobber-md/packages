import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

/*
 * For the package's own commands, `pnpm contract:emit` and `pnpm migration:plan`: neither asks a
 * database. An app has a config of its own, with this package among its `extensions`.
 */
export default definePrismaConfig({
  orm: ormConfig({
    contract: './src/contract.prisma',
    output: './src/generated',
  }),
});
