/*
 * `@jobber-space/api`: the contract, and the types it is written with. The client (`/client`)
 * and the server (`/server`) are entries of their own, so a page carries no server and a server
 * no client; each exports what its side makes of an operation. Each name is in one entry alone,
 * and every type an app's inferred types name is exported, so an app's declarations can name it.
 */

export {
  bytes,
  defineContract,
  defineContracts,
  defineMeta,
  formData,
  json,
  only,
  stream,
} from './contract/contract.js';
export type {
  Answers,
  Api,
  Bytes,
  Contract,
  ContractDefaults,
  Definers,
  EventStream,
  FormBody,
  HttpMethod,
  Json,
  KnownMeta,
  Meta,
  Only,
  Operation,
  Problem,
  StatusCodes,
  WithDefaults,
} from './contract/contract.js';
export { fieldsOf, PROBLEM_MEDIA_TYPE, ProblemSchema } from './contract/problem.js';
export type { Translate } from './contract/problem.js';
export type { JoinApis, MergedAnswers } from './contract/types.js';
export type { InputOf, Issue, OutputOf, Schema } from './contract/schema.js';
