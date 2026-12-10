---
'@jobber-space/api': patch
---

Modules may share a server, each with the routes of its part of the API: the server's macros and options, and what they keep (a rate limit's counters), are said once for them all. A module no longer has to answer its server's whole API as it joins; the app checks, as it starts (or answers its first request), that every operation of each server has its route in one of its modules, and no module starts while one has none. One operation answered by two modules throws as the second joins.
