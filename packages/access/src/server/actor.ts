import { ALL } from '../catalogue.js';
import type {
  Catalogue,
  Grant,
  PlainPermissionOf,
  ScopedPermissionOf,
  ScopeOf,
} from '../catalogue.js';
import { mayManage, scopesOf, uncoveredGrants } from '../held.js';
import type { Held } from '../held.js';

/** The ids each narrow scope covers for this person: their departments, the groups they lead. */
export type ScopeIds<Scope extends string> = Readonly<Partial<Record<Scope, readonly string[]>>>;

/** Whom a permission reaches: everyone, or those within these ids. What a list is filtered by. */
export type Reach<Scope extends string> = typeof ALL | ScopeIds<Scope>;

/** Who asks, as a policy weighs them. */
export interface Actor<C extends Catalogue, Subject = string> {
  readonly id: string;
  readonly held: Held;
  /** The permission, which is a yes or a no. */
  holds(permission: PlainPermissionOf<C>): boolean;
  /** The permission over somebody, whoever they are: where the answer names nobody. */
  holdsForSome(permission: ScopedPermissionOf<C>): boolean;
  /** The permission over this subject. */
  reaches(permission: ScopedPermissionOf<C>, subject: Subject): Promise<boolean>;
  /** Whom the permission reaches; null without it. */
  reach(permission: ScopedPermissionOf<C>): Promise<Reach<ScopeOf<C>> | null>;
  /** Whether they may hand these out, or take them away: nobody gives more than they hold. */
  mayGrant(grants: readonly Grant[]): boolean;
  /** Whether they may manage somebody who holds this: nobody manages a stronger one. */
  mayManage(other: Held): boolean;
}

/** How the app answers whom a narrow scope covers; it alone knows its departments and groups. */
export interface Scopes<Scope extends string, Subject> {
  /** Read when a policy first needs the scope, once for the actor. */
  readonly ids: Readonly<Record<Scope, () => Promise<readonly string[]>>>;
  /**
   * Whether the permission's reach has the subject in it; asked only of somebody who holds the
   * permission. `all` is asked too: the app may have those whom "everyone" leaves out.
   */
  readonly within: (subject: Subject, reach: Reach<Scope>) => boolean | Promise<boolean>;
}

/** A catalogue without narrow scopes needs no `scopes`. */
export type ActorOptions<C extends Catalogue, Subject> = {
  readonly id: string;
  readonly held: Held;
} & ([ScopeOf<C>] extends [never]
  ? { readonly scopes?: never }
  : { readonly scopes: Scopes<ScopeOf<C>, Subject> });

/** The actor of one request. */
export function createActor<C extends Catalogue, Subject = string>(
  catalogue: C,
  options: ActorOptions<C, Subject>,
): Actor<C, Subject> {
  const { id, held } = options;
  const scopes: Scopes<string, Subject> | undefined = options.scopes;
  const read = new Map<string, Promise<readonly string[]>>();

  const idsOf = (scope: string): Promise<readonly string[]> => {
    const reading = read.get(scope) ?? scopes?.ids[scope]?.();

    if (!reading) {
      throw new Error(`Nothing says whom the scope "${scope}" covers`);
    }

    read.set(scope, reading);

    return reading;
  };

  const reach = async (permission: string): Promise<Reach<string> | null> => {
    const names = scopesOf(held, permission);

    if (names.length === 0) {
      return null;
    }

    if (names.includes(ALL)) {
      return ALL;
    }

    return Object.fromEntries(
      await Promise.all(names.map(async (scope) => [scope, await idsOf(scope)] as const)),
    );
  };

  return {
    id,
    held,
    holds: (permission) => scopesOf(held, permission).includes(ALL),
    holdsForSome: (permission) => scopesOf(held, permission).length > 0,
    reach,
    async reaches(permission, subject) {
      const reached = await reach(permission);

      return reached !== null && (await scopes?.within(subject, reached)) === true;
    },
    mayGrant: (grants) => uncoveredGrants(catalogue, held, grants).length === 0,
    mayManage: (other) => mayManage(catalogue, held, other),
  };
}
