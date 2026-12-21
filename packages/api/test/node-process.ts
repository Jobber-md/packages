import { defineApp, serve } from '@jobber-space/api/server';

/*
 * A process that serves an app until a signal, for the tests of `serve`: its module's stop takes
 * a moment, so a second signal comes before it ends.
 */

const app = defineApp().use({
  name: 'slow-stop',
  stop: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    process.stdout.write('stopped\n');
  },
});

await serve(app, { port: 0, host: '127.0.0.1' });
process.stdout.write('listening\n');
