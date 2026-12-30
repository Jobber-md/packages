import assert from 'node:assert/strict';
import { test } from 'node:test';

import { health } from '@jobber-space/api/server';
import type { Module } from '@jobber-space/api/server';

import { at, billsModule, itemsModule, makeApp } from './app-fixtures.ts';

/* An app's life: its modules started in order, drained at once, stopped in reverse. */

test('modules start in order and stop in reverse; none is added once the app started', async () => {
  const log: string[] = [];
  const app = makeApp().use(itemsModule(log)).use(billsModule(log));

  assert.equal(app.status, 'idle');
  await app.start();
  assert.equal(app.status, 'running');
  assert.throws(() => app.use(health()), /modules are added before it starts/);
  await assert.rejects(app.start(), /it starts once/);
  await Promise.all([app.stop(), app.stop()]);
  assert.equal(app.status, 'stopped');
  assert.deepEqual(log, ['items started', 'bills started', 'bills stopped', 'items stopped']);
});

test('a module that fails to start stops those started, in reverse, and its error is thrown', async () => {
  const log: string[] = [];
  const broken: Module = {
    name: 'queue',
    start: () => {
      throw new Error('no broker');
    },
    stop: () => {
      log.push('queue stopped');
    },
  };
  const app = makeApp().use(itemsModule(log)).use(billsModule(log)).use(broken);

  await assert.rejects(app.start(), /no broker/);
  assert.equal(app.status, 'stopped');
  assert.deepEqual(log, ['items started', 'bills started', 'bills stopped', 'items stopped']);
});

test("a module's stop that fails or takes too long keeps no other from stopping", async () => {
  const log: string[] = [];
  const slow: Module = { name: 'slow', stop: () => new Promise(() => {}), stopMs: 10 };
  const failing: Module = {
    name: 'failing',
    stop: () => {
      throw new Error('already closed');
    },
  };
  const app = makeApp().use(itemsModule(log)).use(slow).use(failing);

  await app.start();

  const stopped = await app.stop().then(
    () => undefined,
    (error: unknown) => error,
  );

  assert.ok(stopped instanceof AggregateError);
  assert.deepEqual(
    stopped.errors.map((error: Error) => error.message),
    ['already closed', 'The module "slow" didn\'t stop in 10 ms'],
  );
  assert.deepEqual(log, ['items started', 'items stopped']);
});

test('on: start and stop at their place in the order', async () => {
  const log: string[] = [];
  const app = makeApp()
    .on('start', () => {
      log.push('hook started');
    })
    .on('stop', () => {
      log.push('hook stopped');
    })
    .use(itemsModule(log));

  await app.start();
  assert.throws(() => app.on('error', () => {}), /hooks are added before it starts/);
  await app.stop();
  assert.deepEqual(log, ['hook started', 'items started', 'items stopped', 'hook stopped']);
});

test('drain: every module at once as the server stops taking requests; stop comes after, once', async () => {
  const log: string[] = [];
  let release = () => {};
  const worker: Module = {
    name: 'worker',
    drain: () =>
      new Promise<void>((resolve) => {
        log.push('worker draining');
        release = resolve;
      }),
    stop: () => {
      log.push('worker stopped');
    },
  };
  const app = makeApp()
    .use(itemsModule(log))
    .use(worker)
    .on('drain', () => {
      log.push('hook drained');
    });

  await app.start();

  const drained = app.drain();

  // Draining, the app still answers, though it is no longer ready.
  assert.equal(app.status, 'stopping');
  assert.equal((await app.fetch(at('/api/items'))).status, 200);

  const stopped = app.stop();

  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.deepEqual(log, ['items started', 'worker draining', 'hook drained']);
  release();
  await drained;
  await stopped;
  assert.deepEqual(log, [
    'items started',
    'worker draining',
    'hook drained',
    'worker stopped',
    'items stopped',
  ]);
  assert.equal(app.status, 'stopped');
});

test('drain: one that fails or takes too long keeps no other from draining, nor the app from stopping', async () => {
  const log: string[] = [];
  const app = makeApp()
    .use({ name: 'slow', drain: () => new Promise(() => {}), stopMs: 10 })
    .use({
      name: 'failing',
      drain: () => {
        throw new Error('no queue');
      },
    })
    .use(itemsModule(log));

  await app.start();

  // Not asked to drain, `stop` drains and throws what failed with its own.
  const stopped = await app.stop().then(
    () => undefined,
    (error: unknown) => error,
  );

  assert.ok(stopped instanceof AggregateError);
  assert.deepEqual(
    stopped.errors.map((error: Error) => error.message),
    ['The module "slow" didn\'t drain in 10 ms', 'no queue'],
  );
  assert.deepEqual(log, ['items started', 'items stopped']);
});
