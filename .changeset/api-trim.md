---
'@jobber-space/api': patch
---

Less to learn in a contract: what no app used is gone.

- **`json<T>()` is gone:** every body and every event's data is a schema, so the server checks what it sends and the
  client what it reads. `z.unknown()` is a body nothing checks.
- **`only([…])` is gone:** an operation's codes add to the API's common ones of their status, always.
- **A contract's defaults are gone** (`defineContract(operations, defaults)`, `ContractDefaults`, `WithDefaults`): what
  most operations' `meta` says is the meta schema's default (`z.enum([…]).default('signed-in')`), and each operation
  names its own headers.
