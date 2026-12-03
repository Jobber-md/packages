# `@jobber-space/password-strength`

How hard a password is to guess (`README.md`). It stands apart from the rest of the kit: nothing of it is imported here,
and no other package imports this one. Lint keeps React, the kit and Node's modules out.

- **No languages.** No dictionaries, no names, no texts: a project gives its own words and says the reasons itself.
- **The same everywhere.** A form and a server must give the same score: no clock, no randomness, no environment.
- **Small.** The code stays a few KB; the list is loaded apart (`/common`) and grows only with a measurement of what it
  catches that it didn't.
- **A change to a score is a change for every project:** passwords that were fine may be refused. It comes with a test,
  and the changeset says it.
- **The list keeps its order** (most common first) and its notice (`NOTICE.md`). Its words are never shown to anyone.
