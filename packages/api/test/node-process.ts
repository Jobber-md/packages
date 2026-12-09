import { defineApp } from '@jobber-space/api/app';
import { serve } from '@jobber-space/api/node';

/*
 * A process that serves an app until a signal, for the tests of `/node`: its module's stop takes
 * a moment, so a second signal comes before it ends.
 */

const app = defineApp().use({
  name: 'slow-stop',
  stop: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    process.stdout.write('stopped\n');
  },
});

await serve(app, { port: 0 });
process.stdout.write('listening\n');
