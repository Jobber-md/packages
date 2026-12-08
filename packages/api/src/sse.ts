/*
 * The format of server-sent events, as the HTML standard describes it
 * (https://html.spec.whatwg.org/multipage/server-sent-events.html): its media type, a reader fed
 * text as it comes, and a writer of each event's lines. The server writes it and the client reads
 * it; it knows the format alone, no contract, no schema, no JSON. Small enough to keep here rather
 * than to depend on a package.
 */

export const EVENT_STREAM = 'text/event-stream';

/** Whether a `Content-Type` is server-sent events, whatever its parameters. */
export function isEventStream(contentType: string | null): boolean {
  return contentType !== null && /^text\/event-stream\s*(?:;|$)/i.test(contentType);
}

/* The writer. */

const LINE_BREAK = /\r\n|\r|\n/;

/** An event as its lines: a line of data per line of its text, so a line break can't end it early. */
export function writeEvent(event: string, data: string): string {
  if (LINE_BREAK.test(event)) {
    throw new TypeError(`An event's name is one line: ${JSON.stringify(event)}`);
  }

  return `event: ${event}\n${prefixed('data: ', data)}\n`;
}

/** A comment: the reader skips it, and a connection that carries it isn't idle. */
export function writeComment(text: string): string {
  return `${prefixed(': ', text)}\n`;
}

function prefixed(field: string, text: string): string {
  return text
    .split(LINE_BREAK)
    .map((line) => `${field}${line}\n`)
    .join('');
}

/* The reader: it calls back each event, id and retry. */

export interface SseEvent {
  readonly event: string;
  readonly data: string;
}

export interface SseCallbacks {
  readonly onEvent: (event: SseEvent) => void;
  readonly onId?: (id: string) => void;
  readonly onRetry?: (ms: number) => void;
}

export function createSseReader(callbacks: SseCallbacks): (chunk: string) => void {
  let buffer = '';
  let first = true;
  let afterCr = false;
  let event = '';
  let data: string[] = [];

  const line = (text: string) => {
    if (text === '') {
      // A blank line ends an event; one without data is dropped.
      if (data.length > 0) {
        callbacks.onEvent({ event: event || 'message', data: data.join('\n') });
      }

      event = '';
      data = [];
      return;
    }

    if (text.startsWith(':')) {
      return;
    }

    const colon = text.indexOf(':');
    const field = colon === -1 ? text : text.slice(0, colon);
    let value = colon === -1 ? '' : text.slice(colon + 1);

    if (value.startsWith(' ')) {
      value = value.slice(1);
    }

    switch (field) {
      case 'event': {
        event = value;
        break;
      }

      case 'data': {
        data.push(value);
        break;
      }

      case 'id': {
        if (!value.includes('\0')) {
          callbacks.onId?.(value);
        }

        break;
      }

      case 'retry': {
        if (/^\d+$/.test(value)) {
          callbacks.onRetry?.(Number(value));
        }

        break;
      }

      default: {
        // An unknown field is ignored.
      }
    }
  };

  return (chunk) => {
    buffer += chunk;

    if (first) {
      buffer = buffer.replace(/^\uFEFF/, '');
      first = false;
    }

    // The LF of a CRLF whose CR ended the last chunk.
    if (afterCr && buffer.startsWith('\n')) {
      buffer = buffer.slice(1);
    }

    afterCr = false;

    for (;;) {
      const end = buffer.search(/[\r\n]/);

      if (end === -1) {
        return;
      }

      const crlf = buffer[end] === '\r' && buffer[end + 1] === '\n';

      line(buffer.slice(0, end));
      buffer = buffer.slice(end + (crlf ? 2 : 1));

      // A CR that ends what came may be the first half of a CRLF: the next chunk's LF is skipped.
      if (!crlf && buffer === '' && chunk.endsWith('\r')) {
        afterCr = true;
      }
    }
  };
}
