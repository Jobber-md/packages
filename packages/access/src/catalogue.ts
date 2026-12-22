/** The scope that reaches everyone. Every permission has it; a catalogue names the narrower ones. */
export const ALL = 'all';

/**
 * A permission: a yes or a no, or one that may reach only some of the people. What else the app
 * says of it stays in the entry.
 */
export type PermissionEntry<Scope extends string = string> =
  | {
      readonly [extra: string]: unknown;
      /** The narrower scopes a role may give it with, beside `all`. */
      readonly scopes: readonly Scope[];
      readonly basic?: never;
    }
  | {
      readonly [extra: string]: unknown;
      readonly scopes?: never;
      /**
       * An everyday permission, which gives no power over anyone: left out where people are
       * compared (`mayManage`) and where a role is handed out (`uncoveredGrants`).
       */
      readonly basic?: true;
    };

/** Every permission there is, of one place where roles are given: a company, a platform. */
export interface Catalogue<
  Scope extends string = string,
  Permissions extends Readonly<Record<string, PermissionEntry<Scope>>> = Readonly<
    Record<string, PermissionEntry<Scope>>
  >,
> {
  readonly scopes: readonly Scope[];
  readonly permissions: Permissions;
}

/** A permission's name. */
export type PermissionOf<C extends Catalogue> = keyof C['permissions'] & string;

/** A permission that may be narrow: asked with whom it is about, never as a yes or a no. */
export type ScopedPermissionOf<C extends Catalogue> = {
  [Name in PermissionOf<C>]: C['permissions'][Name] extends { readonly scopes: readonly string[] }
    ? Name
    : never;
}[PermissionOf<C>];

/** A permission that is a yes or a no. */
export type PlainPermissionOf<C extends Catalogue> = Exclude<
  PermissionOf<C>,
  ScopedPermissionOf<C>
>;

/** A narrower scope the catalogue names. */
export type ScopeOf<C extends Catalogue> = C['scopes'][number];

/**
 * Declares a catalogue. Its permissions mean something only because the code asks for them, so
 * they live in the code.
 */
export function defineAccess<
  const Scope extends string,
  const Permissions extends Readonly<Record<string, PermissionEntry<Scope>>>,
>(catalogue: {
  readonly scopes: readonly Scope[];
  readonly permissions: Permissions;
}): Catalogue<Scope, Permissions> {
  if (catalogue.scopes.some((scope) => scope === ALL)) {
    throw new Error(`"${ALL}" is a scope of every permission: a catalogue names the narrower ones`);
  }

  return catalogue;
}

/** Whether a role may give the permission with this scope. */
export function isGrantable(catalogue: Catalogue, grant: Grant): boolean {
  if (!Object.hasOwn(catalogue.permissions, grant.permission)) {
    return false;
  }

  const scopes = catalogue.permissions[grant.permission]?.scopes ?? [];

  return grant.scope === ALL || scopes.includes(grant.scope);
}

/** One permission as a role gives it. */
export interface Grant {
  readonly permission: string;
  /** `all`, or a scope of the permission's. */
  readonly scope: string;
}
