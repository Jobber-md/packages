import { ALL, isGrantable } from './catalogue.js';
import type { Catalogue, Grant, PermissionOf } from './catalogue.js';

/** A role as a person holds it. */
export interface Role {
  /** The owner's: every permission, whatever `grants` says. */
  readonly owner: boolean;
  readonly grants: readonly Grant[];
}

/** What a person holds: the sum of their roles. Plain data, so an API answers it as it is. */
export interface Held {
  readonly owner: boolean;
  /** The scopes of each permission held, `['all']` or the narrower ones. */
  readonly permissions: Readonly<Record<string, readonly string[]>>;
}

/**
 * What these roles give together. A grant the catalogue doesn't know (a permission gone from the
 * code, a scope it no longer takes) gives nothing.
 */
export function heldOf(catalogue: Catalogue, roles: readonly Role[]): Held {
  if (roles.some((role) => role.owner)) {
    const names = Object.keys(catalogue.permissions);

    return { owner: true, permissions: Object.fromEntries(names.map((name) => [name, [ALL]])) };
  }

  const scopes = new Map<string, Set<string>>();

  for (const grant of roles.flatMap((role) => role.grants)) {
    if (isGrantable(catalogue, grant)) {
      const held = scopes.get(grant.permission) ?? new Set<string>();

      scopes.set(grant.permission, held.add(grant.scope));
    }
  }

  return {
    owner: false,
    permissions: Object.fromEntries(
      [...scopes].map(([name, held]) => [name, held.has(ALL) ? [ALL] : [...held]]),
    ),
  };
}

/** The scopes a permission is held with; empty without it. */
export function scopesOf(held: Held, permission: string): readonly string[] {
  return Object.hasOwn(held.permissions, permission) ? (held.permissions[permission] ?? []) : [];
}

/**
 * Whether the permission is held at all, over everyone or over some: what a page shows a button
 * by. Over whom, the server answers.
 */
export function isHeld<C extends Catalogue>(
  _catalogue: C,
  held: Held,
  permission: PermissionOf<C>,
): boolean {
  return scopesOf(held, permission).length > 0;
}

/**
 * The grants one may not hand out, or take away: a permission they don't hold, or a wider scope
 * than theirs. Empty: all of them may be. Two narrow scopes never cover each other.
 */
export function uncoveredGrants(
  catalogue: Catalogue,
  held: Held,
  grants: readonly Grant[],
): Grant[] {
  return grants.filter((grant) => {
    if (!isGrantable(catalogue, grant)) {
      return true;
    }

    const scopes = scopesOf(held, grant.permission);
    const basic = catalogue.permissions[grant.permission]?.basic === true;

    return !basic && !scopes.includes(ALL) && !scopes.includes(grant.scope);
  });
}

/**
 * Whether one may manage somebody who holds `other`: only whom they could have given all of it,
 * so nobody takes over a stronger account. An owner is an owner's alone.
 */
export function mayManage(catalogue: Catalogue, held: Held, other: Held): boolean {
  if (other.owner) {
    return held.owner;
  }

  const grants = Object.entries(other.permissions).flatMap(([permission, scopes]) =>
    scopes.map((scope) => ({ permission, scope })),
  );

  return uncoveredGrants(catalogue, held, grants).length === 0;
}
