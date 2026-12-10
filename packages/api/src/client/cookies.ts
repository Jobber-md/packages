/*
 * A client's cookies on a server: a page's cookies sent on with each call, and the cookies the
 * API sets handed back for the page's answer. A browser keeps its own, and needs neither.
 */

/** A cookie the API set, as a server's framework sets it again on the page's answer. */
export interface SetCookie {
  readonly name: string;
  /** Decoded, as a framework keeps it: it encodes it again as it writes it. */
  readonly value: string;
  /** In seconds; 0 clears it. */
  readonly maxAge?: number;
  readonly expires?: Date;
  readonly path?: string;
  readonly domain?: string;
  readonly secure?: boolean;
  readonly httpOnly?: boolean;
  readonly sameSite?: 'strict' | 'lax' | 'none';
  readonly partitioned?: boolean;
  readonly priority?: 'low' | 'medium' | 'high';
}

/**
 * A client's cookies, where a server renders a page and calls the API for it: in Next.js,
 *
 *   cookies: {
 *     get: async () => (await cookies()).toString(),
 *     set: async (cookie) => (await cookies()).set(cookie),
 *   }
 */
export interface ClientCookies {
  /**
   * The `Cookie` header each call sends, asked per call: the page's request's cookies. A
   * call's own `cookie` header wins; an empty one sends none.
   */
  readonly get?: () => string | undefined | Promise<string | undefined>;
  /**
   * Each cookie a response sets, in order, before `onResponse`: for the page's answer, so a
   * session the API made or ended reaches the browser. What it throws is the call's to throw.
   */
  readonly set?: (cookie: SetCookie) => void | Promise<void>;
}

const SAME_SITE = new Set(['strict', 'lax', 'none']);

const PRIORITY = new Set(['low', 'medium', 'high']);

/**
 * A `Set-Cookie` line as RFC 6265 (5.2) reads it: a name and its value, then its attributes,
 * each by its name in any case. An attribute that doesn't read is left out, as a browser leaves
 * it; a line without a name is none.
 */
export function parseSetCookie(line: string): SetCookie | undefined {
  const [pair = '', ...attributes] = line.split(';');
  const at = pair.indexOf('=');

  if (at === -1) {
    return undefined;
  }

  const name = pair.slice(0, at).trim();
  const raw = unquoted(pair.slice(at + 1).trim());

  if (name === '') {
    return undefined;
  }

  const cookie: { -readonly [K in keyof SetCookie]: SetCookie[K] } = { name, value: decoded(raw) };

  for (const attribute of attributes) {
    const equals = attribute.indexOf('=');
    const key = (equals === -1 ? attribute : attribute.slice(0, equals)).trim().toLowerCase();
    const value = equals === -1 ? '' : attribute.slice(equals + 1).trim();

    switch (key) {
      case 'max-age': {
        if (/^-?\d+$/.test(value)) {
          // A Max-Age of 0 or less expires the cookie now: a framework reads 0 so.
          cookie.maxAge = Math.max(0, Number(value));
        }

        break;
      }

      case 'expires': {
        const time = Date.parse(value);

        if (!Number.isNaN(time)) {
          cookie.expires = new Date(time);
        }

        break;
      }

      case 'domain': {
        // A leading dot is a habit of old servers: the domain is the same without it.
        const domain = value.replace(/^\./, '').toLowerCase();

        if (domain !== '') {
          cookie.domain = domain;
        }

        break;
      }

      case 'path': {
        if (value.startsWith('/')) {
          cookie.path = value;
        }

        break;
      }

      case 'secure': {
        cookie.secure = true;

        break;
      }

      case 'httponly': {
        cookie.httpOnly = true;

        break;
      }

      case 'partitioned': {
        cookie.partitioned = true;

        break;
      }

      case 'samesite': {
        const sameSite = value.toLowerCase();

        if (SAME_SITE.has(sameSite)) {
          cookie.sameSite = sameSite as NonNullable<SetCookie['sameSite']>;
        }

        break;
      }

      case 'priority': {
        const priority = value.toLowerCase();

        if (PRIORITY.has(priority)) {
          cookie.priority = priority as NonNullable<SetCookie['priority']>;
        }

        break;
      }

      default: {
        break;
      }
    }
  }

  return cookie;
}

/** A value may be quoted (RFC 6265's cookie-value): the quotes aren't part of it. */
function unquoted(value: string): string {
  return value.length > 1 && value.startsWith('"') && value.endsWith('"')
    ? value.slice(1, -1)
    : value;
}

/** A value decoded, as it was before it was encoded; one that isn't encoded stays as it came. */
function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
