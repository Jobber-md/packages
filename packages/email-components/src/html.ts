/** HTML that is ready to be put into a letter. Only `element` makes it: a string is always text. */
export class Html {
  readonly #value: string;

  constructor(value: string, key: symbol) {
    if (key !== trusted) {
      throw new TypeError('Html is made by element()');
    }

    this.#value = value;
  }

  toString(): string {
    return this.#value;
  }
}

/** Known to this module alone, so nothing else makes Html of a string. */
const trusted = Symbol('trusted');

/** What an element may hold. Text is escaped; null, undefined and false are nothing. */
export type Children = Html | string | number | null | undefined | false | readonly Children[];

/** CSS by its own names: `{ 'font-size': '16px' }`. */
export type Style = Readonly<Record<string, string | number>>;

export interface Attributes {
  readonly style?: Style;
  readonly [name: string]: string | number | Style | undefined;
}

const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
};

/** Text made safe, in an element and in a quoted attribute alike. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => escapes[character] ?? character);
}

// From the first character on, so nothing a browser skips (a space, a tab) hides another scheme.
const linkAddress = /^(?:https?:|mailto:|tel:)/i;
const imageAddress = /^(?:https?:|cid:|data:image\/)/i;

const addresses = new Map([
  ['href', linkAddress],
  ['action', linkAddress],
  ['formaction', linkAddress],
  ['src', imageAddress],
]);

const namePattern = /^[a-z][a-z0-9-]*$/i;

const voidElements = new Set(['br', 'hr', 'img', 'meta']);

/** Elements whose content isn't plain HTML, so escaping text in them isn't enough. */
const refusedElements = new Set(['script', 'style', 'iframe', 'object', 'embed']);

function checkName(name: string): void {
  if (!namePattern.test(name)) {
    throw new TypeError(`Not a name of an element, an attribute or a style: ${name}`);
  }
}

function writeStyle(style: Style): string {
  return Object.entries(style)
    .map(([name, value]) => {
      checkName(name);

      return `${name}:${value}`;
    })
    .join(';');
}

function writeAttribute(name: string, value: string | number | Style): string {
  checkName(name);

  if (/^on/i.test(name) || name.toLowerCase() === 'srcdoc') {
    throw new TypeError(`A letter has no ${name}`);
  }

  const text = typeof value === 'object' ? writeStyle(value) : String(value);
  const safe = addresses.get(name.toLowerCase());

  if (safe && !safe.test(text)) {
    throw new TypeError(`Not an address a letter may have in ${name}: ${text.slice(0, 40)}`);
  }

  return ` ${name}="${escapeHtml(text)}"`;
}

function writeChildren(children: Children): string {
  if (children === null || children === undefined || children === false) {
    return '';
  }

  if (children instanceof Html) {
    return children.toString();
  }

  if (typeof children === 'string' || typeof children === 'number') {
    return escapeHtml(String(children));
  }

  if (Array.isArray(children)) {
    return children.map(writeChildren).join('');
  }

  // An object from JSON, say: it can look like Html and not be it.
  throw new TypeError('A letter holds text, numbers and elements only');
}

/**
 * An HTML element. Text in it and its attributes are escaped, links and images lead only to
 * addresses that are safe in a letter, and scripts are refused.
 *
 *   element('p', { style: { margin: '0' } }, ['Hello, ', element('strong', {}, name)])
 */
export function element(tag: string, attributes: Attributes = {}, children?: Children): Html {
  checkName(tag);

  if (refusedElements.has(tag.toLowerCase())) {
    throw new TypeError(`A letter has no <${tag}>`);
  }

  const written = Object.entries(attributes)
    .map(([name, value]) => (value === undefined ? '' : writeAttribute(name, value)))
    .join('');

  return new Html(
    voidElements.has(tag.toLowerCase())
      ? `<${tag}${written}/>`
      : `<${tag}${written}>${writeChildren(children)}</${tag}>`,
    trusted,
  );
}

/** Markup of the package's own, as is. Never of anything a caller gives. */
export function ownMarkup(markup: string): Html {
  return new Html(markup, trusted);
}
