import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

/*
 * An app that keeps its contracts, client and routes in a package of their own emits their
 * declarations, and TypeScript must name every type they are inferred as through the package's
 * entries (TS2883 otherwise). The type checks can't see it: inside the package a path into
 * `dist` is relative, and it passes. So an app of a few lines is built here, the package linked
 * into its `node_modules` as an app installs it.
 */

const run = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));

const app = `
import * as z from 'zod';

import { bytes, defineContract, defineContracts, formData, stream } from '@jobber-space/api';
import { defineClient, subscribe } from '@jobber-space/api/client';
import { Api, defineApp } from '@jobber-space/api/app';
import { cacheControl, events, memoryStore, middleware, rateLimiter, timeout, wrap } from '@jobber-space/api/server';
import type { MiddlewareInput } from '@jobber-space/api/server';

export const flows = defineContract([
  { method: 'GET', path: '/flows', response: { 200: z.array(z.object({ id: z.string() })), 403: 'flows.forbidden' } },
  { method: 'GET', path: '/flows/:flow/file', response: { 200: bytes() } },
  { method: 'POST', path: '/flows/import', body: formData(), response: { 204: null } },
  { method: 'POST', path: '/flows/upload', body: formData({ stream: true, fileSize: 1024 }), response: { 204: null } },
  { method: 'GET', path: '/flows/:flow/events', response: { 200: stream({ done: z.object({ id: z.string() }) }) } },
]);

export const health = defineContract([{ method: 'GET', path: '/health', response: { 200: z.literal('ok') } }]);
export const api = defineContracts([flows, health], { common: { 401: 'errors.session' } });

export const http = defineClient<typeof api>()({ baseUrl: '/api' });
export const loud = defineClient<typeof api>()({ baseUrl: '/api', throw: true, fallback: () => ({ code: 'x', detail: 'X' }) });
export const list = () => http.get('/flows');
export const close = () => subscribe(http, '/flows/:flow/events', { params: { flow: 'f1' }, events: {} });

export const auth = middleware(() => ({ user: 'ana' }));
export const staff = middleware(({ user }: MiddlewareInput & { readonly user: string }) => ({ staff: user === 'ana' }));
export const logged = wrap(async (_input, next) => next());
export const rateLimit = rateLimiter({ store: memoryStore() });
export const perUser = rateLimit<{ readonly user: string }>([{ limit: 5, windowMs: 1000, key: ({ user }) => user }]);
export const core = new Api({ name: 'core', contract: flows, stopMs: 1000 })
  .use(logged)
  .use(auth)
  .use(timeout(30_000))
  .get('/flows', perUser, cacheControl('private, max-age=60'), staff, ({ response }) => response(200, []))
  .get('/flows/:flow/file', ({ response }) => response(200, 'RIFF'))
  .post('/flows/import', rateLimit([{ limit: 1, windowMs: 1000 }]), ({ response }) => response(204))
  .post('/flows/upload', async ({ body, response }) => {
    for await (const _part of body) {
      // Each part read as it comes.
    }

    return response(204);
  })
  .get('/flows/:flow/events', ({ response }) => response(200, events<{ event: 'done'; data: { id: string } }>((emit) => {
    emit('done', { id: 'f1' });
  })));
export const healthModule = new Api({ name: 'health', contract: health }).get('/health', ({ response }) => response(200, 'ok'));
export const server = defineApp({ prefix: '/api', common: api.common }).use(core).use(healthModule).on('report', ({ report }) => console.log(report.kind));
`;

test("an app's declarations name every type of its contracts, client and routes", async () => {
  const dir = await mkdtemp(join(tmpdir(), 'api-declarations-'));

  try {
    const modules = join(dir, 'node_modules');

    await mkdir(join(modules, '@jobber-space'), { recursive: true });
    await mkdir(join(dir, 'src'));
    await symlink(root, join(modules, '@jobber-space', 'api'));

    for (const name of ['zod', 'typescript']) {
      await symlink(await realpath(join(root, 'node_modules', name)), join(modules, name));
    }

    await writeFile(join(dir, 'package.json'), '{ "name": "app", "type": "module" }');
    await writeFile(join(dir, 'src', 'api.ts'), app);
    await writeFile(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          module: 'nodenext',
          target: 'es2024',
          lib: ['es2024', 'dom', 'dom.iterable'],
          types: [],
          declaration: true,
          emitDeclarationOnly: true,
          rootDir: 'src',
          outDir: 'out',
          skipLibCheck: true,
        },
        include: ['src'],
      }),
    );

    const tsc = join(modules, 'typescript', 'bin', 'tsc');
    // tsc says what it couldn't name on its output, and fails.
    const built = await run(process.execPath, [tsc, '-p', dir]).then(
      ({ stdout }) => stdout,
      (error: { stdout?: string; message: string }) => error.stdout || error.message,
    );

    assert.equal(built, '');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
