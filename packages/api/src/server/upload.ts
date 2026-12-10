import type { StreamedForm } from '../contract/contract.js';
import { Refusal } from './options.js';
import { ServerRefusal } from './response.js';

/*
 * An upload read as it comes (`formData({ stream: true, fileSize })`): multipart over the web's
 * stream, a part at a time, each file a stream the handler reads. Nothing is read but what the
 * handler asks for, so memory holds a chunk of a file, and the fields within `limits.form`.
 */

/** A field of an upload: its name and text. */
export interface FormField {
  readonly kind: 'field';
  readonly name: string;
  readonly value: string;
}

/** A file of an upload, as it comes: read its `stream` before the next part. */
export interface FormFile {
  readonly kind: 'file';
  /** The field's name. */
  readonly name: string;
  /** The file's name, as the caller gave it: never a path to write to. */
  readonly filename: string;
  /** Its `Content-Type`, `application/octet-stream` when the caller gave none. */
  readonly type: string;
  readonly stream: ReadableStream<Uint8Array>;
}

export type FormPart = FormField | FormFile;

/** An upload the server opened for its handler. */
export interface Upload {
  readonly parts: AsyncIterable<FormPart>;
  /** What broke the body (a limit, a malformed part, the network), which the answer is then. */
  readonly failure: () => unknown;
  /** Once the handler answered: the rest of the body is left unread, a file still open fails. */
  readonly close: () => Promise<void>;
}

/** A multipart boundary is at most 70 characters (RFC 2046). */
const BOUNDARY = /^[0-9a-z'()+_,\-./:=? ]{1,70}$/i;

/** A part's headers larger than this are no form's. */
const HEADERS_LIMIT = 16 * 1024;

const decoder = new TextDecoder();

/**
 * The upload of a request, or a refusal before its handler: a body that says it is larger than
 * its limits allow is a 413, one that isn't a form a 400.
 */
export async function openUpload(
  request: Request,
  form: StreamedForm,
  memory: number,
  readBytes: (request: Request, limit: number) => Promise<Uint8Array>,
): Promise<Upload> {
  const declared = Number(request.headers.get('content-length'));

  if (declared > form.files * form.fileSize + memory) {
    throw new ServerRefusal(413);
  }

  const type = request.headers.get('content-type') ?? '';

  // A form without files: its fields, read whole within the limit.
  if (/^application\/x-www-form-urlencoded\s*(;|$)/i.test(type)) {
    const query = new URLSearchParams(decoder.decode(await readBytes(request, memory)));
    const fields = [...query].map(([name, value]): FormPart => ({ kind: 'field', name, value }));

    return {
      parts: (async function* () {
        yield* fields;
      })(),
      failure: () => undefined,
      close: async () => {},
    };
  }

  const boundary = /^multipart\/form-data\s*;(?:.*;)?\s*boundary=(?:"([^"]+)"|([^\s;]+))/i.exec(
    type,
  );
  const value = boundary?.[1] ?? boundary?.[2];

  if (value === undefined || !BOUNDARY.test(value) || !request.body) {
    throw new Refusal({ status: 400 });
  }

  return multipart(request.body.getReader(), value, form, memory);
}

function multipart(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  boundary: string,
  form: StreamedForm,
  memory: number,
): Upload {
  const body = new Body(reader, new TextEncoder().encode(`\r\n--${boundary}`), memory);
  const open = new Set<OpenFile>();
  let failure: unknown;

  const fail = (error: unknown) => {
    failure ??= error;

    return failure;
  };

  async function* parts(): AsyncGenerator<FormPart> {
    try {
      // The preamble, before the first boundary.
      while ((await body.piece(true)) !== null) {
        // Read past.
      }

      let files = 0;

      while (await body.nextPart()) {
        const { name, filename, type } = head(await body.headers());

        if (filename === undefined) {
          const chunks: Uint8Array[] = [];
          let piece: Uint8Array | null;

          while ((piece = await body.piece(true)) !== null) {
            chunks.push(piece);
          }

          yield { kind: 'field', name, value: decoder.decode(join(chunks)) };
          continue;
        }

        files += 1;

        if (files > form.files) {
          throw new ServerRefusal(413);
        }

        const file = openFile(body, form.fileSize, fail);

        open.add(file);
        yield { kind: 'file', name, filename, type, stream: file.stream };
        // The handler asked for the next part: what it left of this file is read past.
        await file.finish();
        open.delete(file);

        // A file whose stream broke the body leaves nothing to read on.
        if (failure !== undefined) {
          throw failure;
        }
      }
    } catch (error) {
      throw fail(error);
    }
  }

  return {
    parts: parts(),
    failure: () => failure,
    async close() {
      for (const file of open) {
        file.close();
      }

      await reader.cancel().catch(() => {});
    },
  };
}

/** A file's stream, read from the body only as the handler reads it. */
interface OpenFile {
  readonly stream: ReadableStream<Uint8Array>;
  /** Stops the stream, and reads past what is left of the file. */
  readonly finish: () => Promise<void>;
  /** Stops the stream, the upload closed. */
  readonly close: () => void;
}

/** A stream the handler cancelled takes nothing more: what it is given then is dropped. */
function settle(act: () => void): void {
  try {
    act();
  } catch {
    // Cancelled.
  }
}

function openFile(body: Body, limit: number, fail: (error: unknown) => unknown): OpenFile {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  let size = 0;
  let ended = false;
  let stopped = false;
  let pulling: Promise<void> | undefined;

  const count = (piece: Uint8Array) => {
    size += piece.byteLength;

    if (size > limit) {
      throw new ServerRefusal(413);
    }
  };

  const stream = new ReadableStream<Uint8Array>(
    {
      start(given) {
        controller = given;
      },
      pull() {
        pulling = (async () => {
          if (stopped) {
            return;
          }

          let piece: Uint8Array | null;

          try {
            piece = await body.piece(false);

            if (piece !== null) {
              count(piece);
            }
          } catch (error) {
            ended = true;
            settle(() => controller.error(fail(error)));

            return;
          }

          if (piece === null) {
            ended = true;
            settle(() => controller.close());
          } else if (!stopped) {
            settle(() => controller.enqueue(piece));
          }
        })();

        return pulling;
      },
      cancel() {
        stopped = true;
      },
    },
    { highWaterMark: 0 },
  );

  return {
    stream,
    async finish() {
      stopped = true;
      await pulling;

      if (ended) {
        return;
      }

      controller.error(new TypeError('The upload went on to its next part: this file is past'));

      let piece: Uint8Array | null;

      while ((piece = await body.piece(false)) !== null) {
        count(piece);
      }
    },
    close() {
      stopped = true;

      if (!ended) {
        controller.error(new TypeError('The upload is closed: its handler answered'));
      }
    },
  };
}

/**
 * The body as multipart reads it: the bytes up to each delimiter, the part's headers after it.
 * All but the files' bytes count against the memory it may hold.
 */
class Body {
  // A delimiter is a line break and the boundary: the first one, at the body's start, has its
  // line break here.
  private buffer: Uint8Array = Uint8Array.of(13, 10);
  private memory: number;
  private readonly reader: ReadableStreamDefaultReader<Uint8Array>;
  private readonly delimiter: Uint8Array;

  constructor(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    delimiter: Uint8Array,
    memory: number,
  ) {
    this.reader = reader;
    this.delimiter = delimiter;
    this.memory = memory + 2;
  }

  /**
   * The next bytes of a part, `null` once its delimiter is read past. What may be the start of
   * the delimiter is kept until the next chunk tells.
   */
  async piece(held: boolean): Promise<Uint8Array | null> {
    const { delimiter } = this;

    for (;;) {
      const at = indexOf(this.buffer, delimiter);

      if (at === 0) {
        this.spend(delimiter.byteLength);
        this.buffer = this.buffer.subarray(delimiter.byteLength);

        return null;
      }

      const end = at > 0 ? at : this.buffer.byteLength - delimiter.byteLength + 1;

      if (end > 0) {
        const piece = this.buffer.subarray(0, end);

        if (held) {
          this.spend(end);
        }

        this.buffer = this.buffer.subarray(end);

        return piece;
      }

      await this.more();
    }
  }

  /** After a delimiter: whether a part follows, or the body is over. */
  async nextPart(): Promise<boolean> {
    for (;;) {
      // Transport padding: spaces and tabs before the line break.
      let at = 0;

      while (at < this.buffer.byteLength && (this.buffer[at] === 32 || this.buffer[at] === 9)) {
        at += 1;
      }

      if (this.buffer.byteLength - at >= 2) {
        const [first, second] = [this.buffer[at], this.buffer[at + 1]];

        this.spend(at);
        this.buffer = this.buffer.subarray(at);

        if (first === 45 && second === 45) {
          return false;
        }

        if (first === 13 && second === 10) {
          return true;
        }

        throw new Refusal({ status: 400 });
      }

      if (at > HEADERS_LIMIT) {
        throw new Refusal({ status: 400 });
      }

      await this.more();
    }
  }

  /** The part's headers, up to the empty line, the line break before them included. */
  async headers(): Promise<string> {
    for (;;) {
      const at = indexOf(this.buffer, EMPTY_LINE);

      if (at >= 0) {
        const text = decoder.decode(this.buffer.subarray(2, at));

        this.spend(at + EMPTY_LINE.byteLength);
        this.buffer = this.buffer.subarray(at + EMPTY_LINE.byteLength);

        return text;
      }

      if (this.buffer.byteLength > HEADERS_LIMIT) {
        throw new Refusal({ status: 400 });
      }

      await this.more();
    }
  }

  /** Bytes held in memory: a 413 past its limit. */
  private spend(size: number): void {
    this.memory -= size;

    if (this.memory < 0) {
      throw new ServerRefusal(413);
    }
  }

  /** The next chunk, after what is left; a body that ends before its last delimiter is a 400. */
  private async more(): Promise<void> {
    const { done, value } = await this.reader.read();

    if (done) {
      throw new Refusal({ status: 400 });
    }

    this.buffer = this.buffer.byteLength === 0 ? value : join([this.buffer, value]);
  }
}

const EMPTY_LINE = Uint8Array.of(13, 10, 13, 10);

function indexOf(bytes: Uint8Array, sought: Uint8Array): number {
  const [first] = sought;
  let at = bytes.indexOf(first!);

  while (at >= 0 && at + sought.byteLength <= bytes.byteLength) {
    let same = true;

    for (let i = 1; i < sought.byteLength; i += 1) {
      if (bytes[at + i] !== sought[i]) {
        same = false;
        break;
      }
    }

    if (same) {
      return at;
    }

    at = bytes.indexOf(first!, at + 1);
  }

  return -1;
}

function join(chunks: readonly Uint8Array[]): Uint8Array {
  const bytes = new Uint8Array(chunks.reduce((size, chunk) => size + chunk.byteLength, 0));
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return bytes;
}

/** A part's name, file name and type, from its headers; a part without a name is no form's. */
function head(text: string): { name: string; filename: string | undefined; type: string } {
  const headers = new Map<string, string>();

  for (const line of text.split('\r\n')) {
    const colon = line.indexOf(':');

    if (colon > 0) {
      headers.set(line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim());
    }
  }

  const disposition = headers.get('content-disposition') ?? '';
  const params = new Map<string, string>();

  if (!/^form-data\s*(;|$)/i.test(disposition)) {
    throw new Refusal({ status: 400 });
  }

  for (const [, key, quoted, plain] of disposition.matchAll(
    /;\s*([^\s=;]+)\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;]*))/g,
  )) {
    params.set(key!.toLowerCase(), quoted === undefined ? plain!.trim() : unquote(quoted));
  }

  const name = params.get('name');

  if (name === undefined) {
    throw new Refusal({ status: 400 });
  }

  return {
    name,
    filename: extended(params.get('filename*')) ?? params.get('filename'),
    type: headers.get('content-type') || 'application/octet-stream',
  };
}

/**
 * A quoted value as a browser writes it: the HTML standard escapes a quote and a line break as
 * `%22`, `%0D`, `%0A`, and other senders a character with a backslash.
 */
function unquote(value: string): string {
  return value
    .replaceAll(/\\(.)/g, '$1')
    .replaceAll('%22', '"')
    .replaceAll('%0D', '\r')
    .replaceAll('%0A', '\n');
}

/** An RFC 5987 value in UTF-8 (`UTF-8''%E2%82%AC.txt`); another charset, or a broken one, isn't read. */
function extended(value: string | undefined): string | undefined {
  const match = value === undefined ? null : /^utf-8'[^']*'(.*)$/i.exec(value);

  if (!match) {
    return undefined;
  }

  try {
    return decodeURIComponent(match[1]!);
  } catch {
    return undefined;
  }
}
