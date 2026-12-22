# `@jobber-space/access`

Who may do what (`README.md`). It stands apart from the rest of the kit: nothing of it is imported here, and no other
package imports this one. Lint keeps React, the kit and Node's modules out.

- **Two entries.** `.` is plain data and functions over it, for a page and a server alike: the catalogue, what a person
  holds, who may give what. `/server` is one request: its actor and its checks. A page never needs `/server`.
- **No app inside.** No permission, scope, role, status code or text of its own: a catalogue, a refusal and the ids of a
  scope come from the app. No storage: the app reads roles as it likes and gives them to `heldOf`.
- **A permission that may be narrow is never a yes or a no.** `holds` doesn't take one, by its type; it is asked with
  whom it is about (`reaches`), or for whom it reaches (`reach`).
- **What isn't in the catalogue gives nothing.** A grant from a database may be older than the code: `heldOf` drops it,
  and `uncoveredGrants` refuses to hand it out.
- **A no is the default.** `can` passes on a literal `true` alone, and a check that didn't pass never says it did.
- **A change to a rule is a change for every project:** somebody may lose access, or gain it. The changeset says so.
