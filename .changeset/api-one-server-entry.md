---
'@jobber-space/api': patch
---

The server's side is one entry: `@jobber-space/api/app` and `@jobber-space/api/node` are gone, and all they had is in
`@jobber-space/api/server`, by the same names. In an app, rename the two in its imports:
`git grep -lE "@jobber-space/api/(app|node)" | xargs perl -pi -e 's#(\@jobber-space/api)/(app|node)\b#$1/server#g'`,
then join the imports of a file that has several of the entry.
