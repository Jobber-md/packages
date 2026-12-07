import { answer, send, settle } from './call.js';
import type { AnySuccess, LooseInput } from './call.js';
import type { Fallback } from './client.js';
import type { ErrorBody, HttpMethod } from './contract.js';
import { eventDispatcher, eventSchemas } from './events.js';
import type { Handlers } from './events.js';
import { createSseReader } from './sse.js';
import type {
  AnyApi,
  At,
  CallInput,
  EventHandlers,
  EventsOf,
  Failure,
  OperationsOf,
  Resolved,
  Result,
  StreamPathsOf,
} from './types.js';

/*
 * A stream of events read once, to its end, `defineStreamCalls` of
 * `@jobber-space/api/stream`: an AI's reply to a message, a job's progress. Any method,
 * since what it sends is a request like any other; it is never reopened, since sending a POST
 * again would do its work again.
 *
 *   const calls = defineStreamCalls(api, { baseUrl: '/api' });
 *   const result = await calls.post('/chats/:chat/messages', {
 *     params: { chat },
 *     body: { text },
 *     events: { delta: (data) => append(data.text) },
 *     signal,
 *   });
 *
 * The result comes when the stream ends: a success with nothing in it, since the events went to
 * their handlers, or the failure, as a call's. A refusal before the stream begins (a 403, a 404)
 * is the operation's; a stream cut by the network is a `network` failure after the events that
 * came. A call stopped by its own `signal` rejects with what `fetch` threw.
 */

export interface StreamCallsOptions {
  /** The API's root: `/api`, or `http://localhost:4000/api` on a server. */
  readonly baseUrl: string;
  /** Headers for every request, asked per call; a call's own headers win over them. */
  readonly headers?: () => HeadersInit | Promise<HeadersInit>;
  /** Merged into every request's `fetch` options. */
  readonly init?: RequestInit;
  readonly fetch?: typeof fetch;
  /** Check the request and each event's data by their schemas. */
  readonly validate?: boolean;
  /** The header the server names a request by. Defaults to `x-request-id`. */
  readonly requestIdHeader?: string;
  /** As a client's: the error body of a failure the server sent none for. */
  readonly fallback?: Fallback;
  readonly onResponse?: (response: Response) => void | Promise<void>;
  readonly onFailure?: (failure: Failure) => void | Promise<void>;
}

/** What a stream's call takes: a call's input, and a handler per event. */
export type StreamCallInput<X, Provided extends string> = X extends Resolved
  ? CallInput<X, Provided> & { readonly events: EventHandlers<EventsOf<X>> }
  : never;

type StreamCall<A extends AnyApi, M extends HttpMethod, Provided extends string, E> = <
  const Path extends StreamPathsOf<OperationsOf<A>, M>,
>(
  path: Path,
  input: NoInfer<StreamCallInput<At<A, M, Path>, Provided>>,
) => Promise<Result<At<A, M, Path>, E>>;

export interface StreamCalls<A extends AnyApi, Provided extends string = never, E = never> {
  readonly get: StreamCall<A, 'GET', Provided, E>;
  readonly post: StreamCall<A, 'POST', Provided, E>;
  readonly put: StreamCall<A, 'PUT', Provided, E>;
  readonly patch: StreamCall<A, 'PATCH', Provided, E>;
  readonly delete: StreamCall<A, 'DELETE', Provided, E>;
}

/** Calls of the API's streams, each read once to its end. */
export function defineStreamCalls<const A extends AnyApi, Provided extends string = never>(
  api: A,
  options: StreamCallsOptions & { readonly fallback: Fallback },
): StreamCalls<A, Provided, ErrorBody>;

export function defineStreamCalls<const A extends AnyApi, Provided extends string = never>(
  api: A,
  options: StreamCallsOptions,
): StreamCalls<A, Provided>;

export function defineStreamCalls<const A extends AnyApi, Provided extends string = never>(
  api: A,
  options: StreamCallsOptions,
): StreamCalls<A, Provided> {
  const settings = { ...options, validate: options.validate ? api : undefined };

  const call =
    (method: HttpMethod) =>
    async (
      path: string,
      input: LooseInput & { readonly events: Handlers },
    ): Promise<AnySuccess | Failure> => {
      const schemas = eventSchemas(settings.validate, method, path);
      const sent = await send(settings, method, path, input, 'text/event-stream');

      if ('failure' in sent) {
        return settle(settings, sent.failure);
      }

      const { response } = sent;
      const type = response.headers.get('content-type') ?? '';

      // A refusal, or an answer that isn't a stream, is read as a call's.
      if (!response.ok || !response.body || !/^text\/event-stream\b/i.test(type)) {
        const result = await answer(settings, response, sent.entry);

        return result.ok ? result : settle(settings, result);
      }

      const events = eventDispatcher(
        schemas,
        input.events,
        input.signal ?? new AbortController().signal,
      );
      const feed = createSseReader({ onEvent: events.push });

      try {
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();

        for (;;) {
          const chunk = await reader.read();

          if (chunk.done) {
            break;
          }

          feed(chunk.value);
        }
      } catch (error) {
        // A stream the network cut is a failure after the events that came; a stopped one rejects.
        if (!(error instanceof TypeError) || input.signal?.aborted) {
          throw error;
        }

        await events.settled();

        return settle(settings, { ok: false, kind: 'network', message: error.message });
      }

      await events.settled();

      return { ok: true, status: response.status, data: undefined };
    };

  return {
    get: call('GET'),
    post: call('POST'),
    put: call('PUT'),
    patch: call('PATCH'),
    delete: call('DELETE'),
  } as unknown as StreamCalls<A, Provided>;
}
