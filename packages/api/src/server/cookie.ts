import { perRequest } from './per-request.js';

/*
 * A cookie the server sets and reads: its name and attributes said once, so a cookie cleared is
 * the one that was set, and its value signed when it has secrets.
 */

/** A cookie's attributes, said once; what a browser should be told of it, safe unless said otherwise. */
export interface CookieOptions {
  /** How long the browser keeps it, in seconds (`Max-Age`); none: until the browser is closed. */
  readonly maxAge?: number;
  /** The paths it is sent to. Defaults to `/`. */
  readonly path?: string;
  /** The domain it is sent to, its subdomains with it; none: this host alone. */
  readonly domain?: string;
  /** Defaults to `true`: a page's scripts can't read it. */
  readonly httpOnly?: boolean;
  /** Defaults to `true`: sent over HTTPS alone (and to `http://localhost` by most browsers). */
  readonly secure?: boolean;
  /** Defaults to `lax`: sent with another site's links, not with its forms or its calls. `none` needs `secure`. */
  readonly sameSite?: 'strict' | 'lax' | 'none';
  /**
   * A prefix the browser holds the cookie to: `host` (`__Host-`) is set over HTTPS, for this host
   * alone, at `/`; `secure` (`__Secure-`) over HTTPS. Its name is written without it.
   */
  readonly prefix?: 'host' | 'secure';
  /**
   * The keys its value is signed with (HMAC-SHA-256), so a value the server didn't set reads as
   * none. The first signs, every one checks: a new key goes first, the old ones after it until
   * the cookies they signed have expired. A `null` after them lets a value with no signature
   * through, while an app moves to signed cookies; a signature that doesn't check is still none.
   * A signature hides nothing: the browser reads the value.
   */
  readonly secrets?: string | readonly [string, ...(string | null)[]];
}

/** A cookie, by its name and attributes: read of a request, set and cleared on an answer's headers. */
export interface Cookie {
  /** Its name as the browser has it: its prefix too. */
  readonly name: string;
  /**
   * Its value in the request, decoded; `undefined` when there is none, or when it is signed and
   * its signature doesn't check.
   */
  read(request: Request): Promise<string | undefined>;
  /** Sets it on the answer, signed when it has secrets; its earlier `Set-Cookie` there is replaced. */
  set(headers: Headers, value: string): Promise<void>;
  /** Clears it in the browser: an empty value that expires now, at the path and domain it was set at. */
  clear(headers: Headers): void;
}

/** RFC 6265's cookie-name: an HTTP token. */
const TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

/** An attribute's value: visible ASCII and spaces, never the `;` that would end it. */
const ATTRIBUTE = /^[\x20-\x3a\x3c-\x7e]+$/;

/** A signature as `set` writes it: 32 bytes of HMAC-SHA-256 in base64url, with no padding. */
const SIGNATURE = /^[A-Za-z0-9_-]{43}$/;

/** What a browser keeps of a cookie at least (RFC 6265, 6.1): its name and value, in bytes. */
const MAX_SIZE = 4096;

/**
 * A cookie, its attributes said once: what a session's macro reads, a sign-in sets and a
 * sign-out clears, on a request and the answer's headers, in a handler or a macro (a refusal
 * takes them too). Its value is encoded as it is set, and decoded as it is read.
 *
 *   export const sessionCookie = defineCookie('session', {
 *     maxAge: 30 * 24 * 60 * 60,
 *     prefix: 'host',
 *     secrets: [env.COOKIE_SECRET, env.COOKIE_SECRET_BEFORE],
 *   });
 *
 *   .macro('auth', {
 *     default: true,
 *     derive: async (_on: boolean, { request }, { headers }) => {
 *       const session = await sessions.find(await sessionCookie.read(request));
 *
 *       if (!session) {
 *         sessionCookie.clear(headers);
 *         throw new Refusal({ status: 401 });
 *       }
 *
 *       return { session };
 *     },
 *   })
 *
 * What a browser would refuse, or drop without a word, is a programming error, thrown here: a
 * name that isn't a token, `sameSite: 'none'` without `secure`, a prefix its attributes break.
 */
export function defineCookie(name: string, options: CookieOptions = {}): Cookie {
  const {
    maxAge,
    path = '/',
    domain,
    httpOnly = true,
    secure = true,
    sameSite = 'lax',
    prefix,
    secrets,
  } = options;

  if (!TOKEN.test(name)) {
    throw new TypeError(`A cookie's name is a token, which "${name}" isn't`);
  }

  if (maxAge !== undefined && !(Number.isInteger(maxAge) && maxAge >= 0)) {
    throw new TypeError(`The cookie "${name}": its maxAge is whole seconds, 0 or more`);
  }

  if (!ATTRIBUTE.test(path) || !path.startsWith('/')) {
    throw new TypeError(`The cookie "${name}": its path starts with /, and has no ;`);
  }

  if (domain !== undefined && !ATTRIBUTE.test(domain)) {
    throw new TypeError(`The cookie "${name}": its domain has no ;`);
  }

  if (sameSite === 'none' && !secure) {
    throw new TypeError(`The cookie "${name}": a browser takes sameSite: 'none' only with secure`);
  }

  if (prefix && !secure) {
    throw new TypeError(`The cookie "${name}": a browser takes its prefix only with secure`);
  }

  if (prefix === 'host' && (path !== '/' || domain !== undefined)) {
    throw new TypeError(`The cookie "${name}": a browser takes __Host- only at /, with no domain`);
  }

  const full =
    prefix === 'host' ? `__Host-${name}` : prefix === 'secure' ? `__Secure-${name}` : name;
  const keys = secrets === undefined ? undefined : signing(full, secrets);

  // The attributes every `Set-Cookie` of it carries: a clear that differs from the set clears nothing.
  const attributes = [
    `Path=${path}`,
    ...(domain === undefined ? [] : [`Domain=${domain}`]),
    ...(secure ? ['Secure'] : []),
    ...(httpOnly ? ['HttpOnly'] : []),
    `SameSite=${sameSite[0]?.toUpperCase()}${sameSite.slice(1)}`,
  ];

  return {
    name: full,
    async read(request) {
      const raw = jarOf(request).get(full);

      if (raw === undefined) {
        return undefined;
      }

      if (!keys) {
        return decoded(raw);
      }

      const verified = await keys.verify(raw);

      return verified === undefined ? undefined : decoded(verified);
    },
    async set(headers, value) {
      const encoded = encodeURIComponent(value);
      const written = keys ? await keys.sign(encoded) : encoded;

      if (new TextEncoder().encode(`${full}=${written}`).byteLength > MAX_SIZE) {
        throw new TypeError(
          `The cookie "${full}" is over ${String(MAX_SIZE)} bytes: a browser drops it`,
        );
      }

      put(headers, full, [
        `${full}=${written}`,
        ...attributes,
        ...(maxAge === undefined ? [] : [`Max-Age=${String(maxAge)}`]),
      ]);
    },
    clear(headers) {
      put(headers, full, [`${full}=`, ...attributes, 'Max-Age=0']);
    },
  };
}

/** A value as it was set, `undefined` for one that isn't (`%` broken by hand). */
function decoded(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

/**
 * The cookie's `Set-Cookie` on the answer, in place of one it already had there: a sign-in that
 * clears and then sets sends the set alone.
 */
function put(headers: Headers, name: string, parts: readonly string[]): void {
  const others = headers.getSetCookie().filter((line) => !line.startsWith(`${name}=`));

  headers.delete('set-cookie');

  for (const line of others) {
    headers.append('set-cookie', line);
  }

  headers.append('set-cookie', parts.join('; '));
}

/* The request's cookies. */

/** Each request's cookies, read once however many ask. */
const jars = perRequest<ReadonlyMap<string, string>>('cookies');

/**
 * The request's cookies by name, their values as sent. A name sent twice (a cookie of a path
 * beside one of `/`) keeps the first: the browser sends the one of the longer path first.
 */
function jarOf(request: Request): ReadonlyMap<string, string> {
  const known = jars.get(request);

  if (known) {
    return known;
  }

  const jar = new Map<string, string>();

  for (const pair of (request.headers.get('cookie') ?? '').split(';')) {
    const at = pair.indexOf('=');

    if (at === -1) {
      continue;
    }

    const name = pair.slice(0, at).trim();
    const value = pair.slice(at + 1).trim();

    if (name !== '' && !jar.has(name)) {
      // A value may be quoted (RFC 6265's cookie-value): the quotes aren't part of it.
      jar.set(
        name,
        value.length > 1 && value.startsWith('"') && value.endsWith('"')
          ? value.slice(1, -1)
          : value,
      );
    }
  }

  jars.set(request, jar);

  return jar;
}

/* A signature. */

interface Signing {
  /** The value with its signature: `value.signature`. */
  sign(value: string): Promise<string>;
  /** The value of a signed one whose signature checks, or of an unsigned one a `null` lets through. */
  verify(raw: string): Promise<string | undefined>;
}

/**
 * A cookie's signatures, by its secrets. Each signs the name with the value, so a value signed
 * for one cookie isn't another's. The keys are made once, at the first use: Web Crypto, in a
 * browser, on Node and at the edge alike.
 */
function signing(name: string, secrets: NonNullable<CookieOptions['secrets']>): Signing {
  const list: readonly (string | null)[] = typeof secrets === 'string' ? [secrets] : secrets;
  const unsigned = list.includes(null);
  const given = list.filter((secret): secret is string => secret !== null);

  if (list[0] === null || given.length === 0 || given.some((secret) => secret === '')) {
    throw new TypeError(
      `The cookie "${name}": its secrets are strings, not empty, and the first signs`,
    );
  }

  let keys: Promise<CryptoKey[]> | undefined;

  const keysOf = () => {
    keys ??= Promise.all(
      given.map((secret) =>
        crypto.subtle.importKey(
          'raw',
          new TextEncoder().encode(secret),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign', 'verify'],
        ),
      ),
    );

    return keys;
  };

  const signed = (value: string) => new TextEncoder().encode(`${name}=${value}`);

  return {
    async sign(value) {
      const [key] = await keysOf();
      const signature = await crypto.subtle.sign('HMAC', key as CryptoKey, signed(value));

      return `${value}.${base64url(new Uint8Array(signature))}`;
    },
    async verify(raw) {
      // An encoded value keeps its `.`, so the signature is what follows the last one.
      const at = raw.lastIndexOf('.');
      const signature = at === -1 ? '' : raw.slice(at + 1);

      if (!SIGNATURE.test(signature)) {
        return unsigned ? raw : undefined;
      }

      const value = raw.slice(0, at);
      const bytes = fromBase64url(signature);

      for (const key of await keysOf()) {
        // Web Crypto's `verify` compares in constant time: a signature isn't guessed a byte at a time.
        if (await crypto.subtle.verify('HMAC', key, bytes, signed(value))) {
          return value;
        }
      }

      return undefined;
    },
  };
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

function fromBase64url(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (char) =>
    char.charCodeAt(0),
  );
}
