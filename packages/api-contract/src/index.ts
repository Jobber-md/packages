/*
 * The contract itself, `@jobber-space/api-contract`: what an API's operations take and answer.
 * The client (`/client`), the streams of events (`/stream`) and the server's checks (`/server`)
 * are entries of their own.
 */

export {
  bytes,
  contract,
  formData,
  group,
  HTTP_METHODS,
  json,
  noBody,
  stream,
} from './contract.js';
export type {
  Bytes,
  Contract,
  ContractInit,
  Entry,
  EventData,
  Events,
  EventStream,
  FormBody,
  Group,
  HttpMethod,
  Json,
  NoBody,
  Operation,
  ParamSchemas,
  ResponseBody,
  Responses,
} from './contract.js';
export type { InputOf, Issue, OutputOf, Schema } from './schema.js';
export type {
  Address,
  AnyContract,
  CallArgs,
  CallInput,
  ErrorOf,
  EventDataOf,
  EventHandlers,
  EventOf,
  EventsOf,
  Failure,
  HrefArgs,
  HrefInput,
  OperationAt,
  Operations,
  PathsOf,
  RequestOf,
  Resolved,
  ResponseOf,
  Result,
  StreamPathsOf,
  Success,
  Unanswered,
} from './types.js';
