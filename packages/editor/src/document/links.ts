/*
 * Links a text may hold. The editor takes an address only through `linkHref`, and the
 * reader opens only what `isSafeLink` passes, so an API that checks a stored text with
 * `isSafeLink` never refuses a link the editor made. Plain string work: this runs without
 * the DOM and without Node's URL.
 */

/** What a link may open: the reader shows any other as plain text. */
export const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:'] as const;

/**
 * An address the reader opens: http(s) or mailto, nothing hidden in it. Browsers drop tabs
 * and line breaks from a link, so `java\tscript:` is refused as well, not read past.
 */
export function isSafeLink(href: string): boolean {
  // oxlint-disable-next-line no-control-regex -- control characters are what this looks for.
  if (/[\u0000- \u007f]/.test(href)) {
    return false;
  }

  const scheme = /^([a-z][a-z0-9+.-]*:)/i.exec(href)?.[1]?.toLowerCase();

  return (
    scheme !== undefined &&
    (LINK_PROTOCOLS as readonly string[]).includes(scheme) &&
    href.length > scheme.length + (scheme === 'mailto:' ? 0 : 2)
  );
}

/** An address that says how to open it: `https://…`, `mailto:…`. */
const WITH_SCHEME = /^(?:[a-z][a-z0-9+.-]*:\/\/|mailto:)/i;

const EMAIL = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;

/** A site's address: `//`, an optional `user@`, the host, an optional port. */
const SITE = /^[a-z][a-z0-9+.-]*:\/\/(?:[^/?#@]*@)?([^/?#:@]+)(?::\d*)?(?:[/?#]|$)/i;

/** What a host can't hold: URL refuses it, and the reader shows such a link as text. */
const HOST_FORBIDDEN = /[\s%<>[\]\\^|]/;

/**
 * A link's address as the author typed it, as the reader opens it: `www.example.com` or
 * `example.com/page` as https, `ana@example.com` as mailto, an address with its scheme as
 * it is. `null` for anything else: what `isSafeLink` refuses, what isn't an address at all
 * (`/page`, a word) and a site without a host.
 */
export function linkHref(input: string): string | null {
  const value = input.trim();
  const explicit = WITH_SCHEME.test(value);
  const href = explicit ? value : EMAIL.test(value) ? `mailto:${value}` : `https://${value}`;

  if (!isSafeLink(href)) {
    return null;
  }

  if (/^mailto:/i.test(href)) {
    return href;
  }

  const host = SITE.exec(href)?.[1];

  // Without a scheme it is a site only with a domain: "intranet" alone is a word.
  return host && !HOST_FORBIDDEN.test(host) && (explicit || host.includes('.')) ? href : null;
}
