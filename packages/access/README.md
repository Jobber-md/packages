# @jobber-space/access

Who may do what: a catalogue of permissions, what a person's roles give them, and the checks a server and a page ask.
No dependencies, no storage, no texts. Part of [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber
Space SRL; the other packages of the kit don't need it.

```sh
pnpm add @jobber-space/access
```

## The catalogue

Permissions live in the code, as only the code gives them a meaning. One catalogue for each place where roles are given:
a company, the platform above the companies.

```ts
import { defineAccess } from '@jobber-space/access';

export const companyAccess = defineAccess({
  // Beside `all`, which every permission has.
  scopes: ['department', 'group'],
  permissions: {
    'course:take': { basic: true },
    'course:write': {},
    'user:create': {},
    'result:read': { scopes: ['department', 'group'] },
  },
});
```

- **`scopes`**: the permission may reach only some of the people, and a role says which.
- **`basic`**: an everyday permission that gives no power over anyone. It is left out where people are compared and
  where a role is handed out.
- Anything else in an entry is the app's own: `{ apiKey: true }`.

## What a person holds

The app reads the roles from wherever it keeps them. A person may have several, and they add up; an owner's gives
everything.

```ts
import { heldOf, isHeld } from '@jobber-space/access';

const held = heldOf(companyAccess, [
  { owner: false, grants: [{ permission: 'result:read', scope: 'department' }] },
  { owner: false, grants: [{ permission: 'course:take', scope: 'all' }] },
]);
// { owner: false, permissions: { 'result:read': ['department'], 'course:take': ['all'] } }

isHeld(companyAccess, held, 'result:read'); // true: show the button
```

`held` is plain data: answer it from the API, and the page asks `isHeld` of the same thing.

## Policies

A function of who asks and, where it matters, of the record.

```ts
import type { Actor } from '@jobber-space/access/server';

type Member = Actor<typeof companyAccess>;

export const ResultPolicy = {
  read: (actor: Member, result: { userId: string }) =>
    result.userId === actor.id
      ? actor.holds('course:take')
      : actor.reaches('result:read', result.userId),
  list: (actor: Member) => actor.reach('result:read'),
};

export const PersonPolicy = {
  resetPassword: (actor: Member, person: { id: string; held: Held }) =>
    actor.holds('user:create') && person.id !== actor.id && actor.mayManage(person.held),
};
```

- **`holds`**: a permission that is a yes or a no. One with scopes doesn't compile here.
- **`reaches`**: a permission with scopes, over this person.
- **`reach`**: whom it reaches: `'all'`, or the ids of each scope; null without it.
- **`holdsForSome`**: held in any scope, for an answer that names nobody.
- **`mayGrant`**: nobody hands out, or takes away, more than they hold.
- **`mayManage`**: nobody manages somebody whose permissions they couldn't have given. An owner is an owner's alone.

## A request

```ts
import { ALL } from '@jobber-space/access';
import { createAccess, createActor } from '@jobber-space/access/server';

const actor = createActor(companyAccess, {
  id: user.id,
  held,
  scopes: {
    // Read when a policy first needs them, once a request.
    ids: { department: () => departmentsOf(user.id), group: () => groupsLedBy(user.id) },
    // Whether they are in it; `all` is asked too, for those whom "everyone" leaves out.
    within: (userId, reach) => reach === ALL || isMemberOfAny(userId, reach),
  },
});

const access = createAccess({
  // Asked at each question: read what they hold here, once, if not before.
  actor: () => actor,
  refusal: () => new Refusal({ status: 403, code: 'forbidden' }),
  // With @jobber-space/api: a handler that asked nothing is a 500.
  passed: duty(request, 'access').done,
});
```

```ts
await access.can(CoursePolicy.write);

const result = await findResult(params.result);
await access.can(ResultPolicy.read, result);

const reach = await access.reach(ResultPolicy.list); // refused without the permission
return response(200, await listResults(reach));
```

`access.anyone()` says that coming in was enough. The actor may be any object: an app with two catalogues gives its policies
both. On a public route it throws the refusal.
