import type * as Client from './client.js';
import type * as ServerClient from './client.react-server.js';

// Both builds of `./client` export the same names with the same types: the package's types are
// client.ts's (the `react-server` condition picks the other build). A type check alone.
type Exports<T> = { [K in keyof T]: T[K] };
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

export type ClientBuildsMatch = Same<Exports<typeof Client>, Exports<typeof ServerClient>>;

true satisfies ClientBuildsMatch;
