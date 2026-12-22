---
'@jobber-space/access': patch
---

A new package: who may do what. `defineAccess` declares a catalogue of permissions, with scopes where one may reach only
some of the people; `heldOf` adds up a person's roles; `uncoveredGrants` and `mayManage` say who may give a role and
manage whom. `/server` has a request's `createActor` and `createAccess`.
