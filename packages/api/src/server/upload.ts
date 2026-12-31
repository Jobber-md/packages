import type { StreamedForm } from '../contract/contract.js';
import { readBytes } from './body.js';
import { bodyOf } from './light-request.js';
import { MultipartBody, partHead } from './multipart.js';
import { Refusal } from './options.js';
import { ServerRefusal } from './refusal.js';
import type { Source } from './source.js';

/*
 * An upload read as it comes (`formData({ stream: true, fileSize })`): multipart, a part at a time,
 * each file a stream the handler reads. Nothing is read but what the handler asks for, so memory
 * holds a chunk of a file, and the fields within `limits.form`.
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

const decoder = new TextDecoder();

/**
 * The upload of a request, or a refusal before its handler: a body that says it is larger than
 * its limits allow is a 413, one that isn't a form a 400.
 */
export async function openUpload(
  request: Request,
  form: StreamedForm,
  memory: number,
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

  if (value === undefined || !BOUNDARY.test(value)) {
    throw new Refusal({ status: 400 });
  }

  const source = bodyOf(request);

  if (!source) {
    throw new Refusal({ status: 400 });
  }

  return multipart(source, value, form, memory);
}

function multipart(
  source: Source<Uint8Array>,
  boundary: string,
  form: StreamedForm,
  memory: number,
): Upload {
  const body = new MultipartBody(source, Buffer.from(`\r\n--${boundary}`), memory);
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
        const { name, filename, type } = partHead(await body.headers());

        if (filename === undefined) {
          const chunks: Uint8Array[] = [];
          let piece: Uint8Array | null;

          while ((piece = await body.piece(true)) !== null) {
            chunks.push(piece);
          }

          yield { kind: 'field', name, value: decoder.decode(Buffer.concat(chunks)) };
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

      await source.stop().catch(() => {});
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

function openFile(body: MultipartBody, limit: number, fail: (error: unknown) => unknown): OpenFile {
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
