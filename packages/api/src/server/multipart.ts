import { Refusal } from './options.js';
import { ServerRefusal } from './refusal.js';
import type { Source } from './source.js';

/* The bytes of a multipart body: its parts told apart by their delimiter, a part's headers read. */

/** A part's headers larger than this are no form's. */
const HEADERS_LIMIT = 16 * 1024;

const decoder = new TextDecoder();

const EMPTY_LINE = Uint8Array.of(13, 10, 13, 10);

/**
 * The body as multipart reads it: the bytes up to each delimiter, the part's headers after it.
 * All but the files' bytes count against the memory it may hold.
 */
export class MultipartBody {
  // A delimiter is a line break and the boundary: the first one, at the body's start, has its
  // line break here.
  private buffer: Uint8Array = Uint8Array.of(13, 10);
  private memory: number;
  private readonly source: Source<Uint8Array>;
  private readonly delimiter: Uint8Array;

  constructor(source: Source<Uint8Array>, delimiter: Uint8Array, memory: number) {
    this.source = source;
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
    const chunk = await this.source.next();

    if (!chunk) {
      throw new Refusal({ status: 400 });
    }

    this.buffer = this.buffer.byteLength === 0 ? chunk : plain(Buffer.concat([this.buffer, chunk]));
  }
}

/** Where the sought bytes start, -1 when they don't: Node's own search, as a file is all bytes to look through. */
function indexOf(bytes: Uint8Array, sought: Uint8Array): number {
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).indexOf(sought);
}

/** A `Buffer`'s bytes as plain ones, which a file's stream gives its handler. */
function plain({ buffer, byteOffset, byteLength }: Buffer): Uint8Array {
  return new Uint8Array(buffer, byteOffset, byteLength);
}

/** A part's name, file name and type, from its headers; a part without a name is no form's. */
export function partHead(text: string): {
  name: string;
  filename: string | undefined;
  type: string;
} {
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
