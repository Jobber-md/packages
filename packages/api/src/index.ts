/*
 * The contract itself, `@jobber-space/api`: what an API's operations take and answer. The client
 * (`/client`), the streams of events (`/stream`) and the server (`/server`) are entries of their
 * own, so a page carries no server and a server no client.
 */

export {
  bytes,
  defineContract,
  defineContracts,
  formData,
  HTTP_METHODS,
  json,
  stream,
} from './contract.js';
export type {
  Answer,
  Answers,
  Api,
  ApiInit,
  Body,
  Bytes,
  Codes,
  Contract,
  Entry,
  ErrorBody,
  ErrorCode,
  EventData,
  Events,
  EventStream,
  FormBody,
  HttpMethod,
  Json,
  Operation,
} from './contract.js';
export type { InputOf, Issue, OutputOf, Schema } from './schema.js';
export type {
  AnyApi,
  At,
  BodyIn,
  BodyOut,
  CallArgs,
  CallInput,
  CodesAt,
  ErrorStatus,
  EventDataOf,
  EventHandlers,
  EventIn,
  EventsOf,
  Failure,
  HrefArgs,
  HrefInput,
  OperationAt,
  OperationsOf,
  PathsOf,
  Refused,
  RequestOf,
  Resolved,
  Result,
  StreamPathsOf,
  Success,
  SuccessStatus,
  Unanswered,
} from './types.js';
