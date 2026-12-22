export { ALL, defineAccess, isGrantable } from './catalogue.js';
export type {
  Catalogue,
  Grant,
  PermissionEntry,
  PermissionOf,
  PlainPermissionOf,
  ScopedPermissionOf,
  ScopeOf,
} from './catalogue.js';
export { heldOf, isHeld, mayManage, scopesOf, uncoveredGrants } from './held.js';
export type { Held, Role } from './held.js';
