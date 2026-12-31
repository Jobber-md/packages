import type { LookAxis, SlotLists, VariantLists } from '#/variants/variant-lists.js';

import { propNames } from './prop-names.js';
import { stateNames } from './state-names.js';

/** The attributes every part writes its look on, without their `data-`. */
const looks: readonly string[] = [
  'variant',
  'tone',
  'size',
  'layout',
] satisfies readonly LookAxis[];

/** The elements only one part of the kit's draws, so `td[data-variant='name']` says its slot. */
const slotOfTag: Readonly<Record<string, string>> = { td: 'table-cell', th: 'table-head' };

/**
 * The slots that show a variant given to another part: a tab the one of its Tabs, a skeleton its
 * part's size. A rule on them is that part's, and the lists name the part alone.
 */
const partOf: Readonly<Record<string, string>> = {
  'avatar-group-count': 'avatar',
  'avatar-skeleton': 'avatar',
  'badge-skeleton': 'badge',
  'button-skeleton': 'button',
  'calendar-months': 'calendar',
  'calendar-skeleton': 'calendar',
  chip: 'chip-group',
  'combobox-chips': 'combobox-input',
  'date-picker-skeleton': 'control-skeleton',
  'date-range-picker-button': 'date-picker-group',
  'date-range-picker-skeleton': 'control-skeleton',
  'date-time-picker-skeleton': 'control-skeleton',
  'navigation-menu-trigger': 'navigation-menu-link',
  'status-indicator': 'status',
  'tabs-indicator': 'tabs',
  'tabs-list': 'tabs',
  'tabs-tab': 'tabs',
};

/** Those of them that an axis of the app's own goes on too, and no other: the kit writes it there. */
const takesOwn: ReadonlySet<string> = new Set([
  'avatar-group-count',
  'combobox-chips',
  'date-range-picker-button',
  'navigation-menu-trigger',
  'tabs-tab',
]);

const takenNames: ReadonlySet<string> = new Set(propNames);

/** An element a selector may stand for, one for each slot it can have; none where it says none. */
interface Element {
  slot?: string | undefined;
  /** Its tag, class or id: it may be an app's own element, no part of the kit's. */
  mark?: string | undefined;
  values: Readonly<Record<string, string>>;
}

/** A value a rule names, and the slots it names it on; none may be any part's. */
interface Named {
  axis: string;
  value: string;
  slots: Set<string | undefined>;
  /** Whether an attribute is all it says of an element (`[data-size='2xl']`). */
  bare: boolean;
  /** Whether the rule draws the value, or only leaves it out (`:not([data-size='sm'])`). */
  drawn: boolean;
}

/** What reads the selectors of a rule. */
interface Reader {
  /** The attributes that are a look's, without their `data-`. */
  axes: ReadonlySet<string>;
  /** Takes the elements a selector passes on its way, and those it only leaves out. */
  see: (elements: readonly Element[], drawn: boolean) => void;
}

const anything: Element = { values: {} };

/** Two halves of one compound as one element, or nothing where they contradict each other. */
function both(first: Element, second: Element): Element | undefined {
  if (first.slot !== undefined && second.slot !== undefined && first.slot !== second.slot) {
    return undefined;
  }

  for (const [axis, value] of Object.entries(second.values)) {
    if ((first.values[axis] ?? value) !== value) {
      return undefined;
    }
  }

  return {
    slot: first.slot ?? second.slot,
    mark: first.mark ?? second.mark,
    values: { ...first.values, ...second.values },
  };
}

/** Where the bracket or the string that opens at `start` ends, just past it. */
function endOf(text: string, start: number): number {
  const open = text[start];

  if (open === '"' || open === "'") {
    let at = start + 1;

    while (at < text.length && text[at] !== open) {
      at += text[at] === '\\' ? 2 : 1;
    }

    return at + 1;
  }

  const close = open === '(' ? ')' : ']';
  let at = start + 1;

  while (at < text.length && text[at] !== close) {
    at = /["'([]/.test(text[at] ?? '') ? endOf(text, at) : at + 1;
  }

  return at + 1;
}

/** The text cut at what `cut` matches, outside brackets and strings. */
function split(text: string, cut: RegExp): string[] {
  const parts = [''];

  for (let at = 0; at < text.length;) {
    const char = text[at] ?? '';
    const end = /["'([]/.test(char) ? endOf(text, at) : at + (char === '\\' ? 2 : 1);

    if (cut.test(char)) {
      parts.push('');
    } else {
      parts[parts.length - 1] += text.slice(at, end);
    }

    at = end;
  }

  return parts.map((part) => part.trim()).filter(Boolean);
}

/** The simple selectors of a compound: a tag, a class, `&`, an attribute, a pseudo-class. */
const simpleSelector = /&|\[|::?[\w-]+\(?|[.#]?(?:[\w-]|\\.)+|\*/g;

const attribute =
  /^\[\s*data-([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*(?:\s[is]\s*)?\]$/;

/** The elements a list of selectors stands for; those it passes on the way go to the reader. */
function elementsOf(selectors: string, parents: readonly Element[], reader: Reader): Element[] {
  const { axes, see } = reader;

  return split(selectors, /,/).flatMap((selector) => {
    const compounds = split(selector, /[\s>+~]/);
    let subject: Element[] = [];

    for (const compound of compounds) {
      see(subject, true);
      subject = [anything];

      const leftOut: string[] = [];

      const and = (halves: readonly Element[]) => {
        subject = subject.flatMap((element) => halves.flatMap((half) => both(element, half) ?? []));
      };

      // Its own place in the text: the selectors inside an `:is()` are read by the same expression.
      const simple = new RegExp(simpleSelector);

      for (let found = simple.exec(compound); found; found = simple.exec(compound)) {
        const [text] = found;

        if (text === '&') {
          and(parents);
        } else if (text === '[') {
          const end = endOf(compound, found.index);
          const [, name = '', ...values] = attribute.exec(compound.slice(found.index, end)) ?? [];
          const value = values.find((one) => one !== undefined);

          simple.lastIndex = end;

          if (name === 'slot') {
            and([{ slot: value, values: {} }]);
          } else if (axes.has(name) && value !== undefined) {
            and([{ values: { [name]: value } }]);
          }
        } else if (text.endsWith('(')) {
          const end = endOf(compound, found.index + text.length - 1);

          simple.lastIndex = end;

          const inside = compound.slice(found.index + text.length, end - 1);

          if (text === ':is(' || text === ':where(') {
            and(elementsOf(inside, parents, reader));
          } else if (text === ':has(') {
            // Another element, which the rule goes by: a frame round a table of cards.
            see(
              elementsOf(inside, [anything], reader).filter(({ slot }) => slot !== undefined),
              true,
            );
          } else if (text === ':not(') {
            leftOut.push(inside);
          }
        } else if (!/^[:*]/.test(text)) {
          and([{ slot: slotOfTag[text], mark: text, values: {} }]);
        }
      }

      for (const inside of leftOut) {
        const without = elementsOf(inside, parents, {
          axes,
          see: (elements) => see(elements, false),
        });

        see(
          without.flatMap((half) => subject.flatMap((element) => both(half, element) ?? [])),
          false,
        );
      }
    }

    return subject;
  });
}

/** A string, kept, or a comment, dropped: the one's quotes may stand in the other. */
const stringOrComment = /("(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*')|\/\*[^]*?(?:\*\/|$)/g;

/** Every value of an axis the CSS names, by rule, nested rules too. */
function namedIn(source: string, axes: ReadonlySet<string>): Named[] {
  const css = source.replace(stringOrComment, (_, string: string | undefined) => string ?? ' ');
  const named: Named[] = [];
  const stack: (readonly Element[])[] = [];
  let prelude = '';

  for (let at = 0; at < css.length;) {
    const char = css[at] ?? '';
    const end = /["'([]/.test(char) ? endOf(css, at) : at + 1;

    if (char === '{') {
      const parents = stack.at(-1) ?? [anything];

      if (prelude.trim().startsWith('@')) {
        stack.push(parents);
      } else {
        const values = new Map<string, Named>();
        const see: Reader['see'] = (elements, drawn) => {
          for (const { slot, mark, values: given } of elements) {
            for (const [axis, value] of Object.entries(given)) {
              const key = `${axis}=${value} ${drawn}`;
              const one = values.get(key) ?? { axis, value, slots: new Set(), bare: false, drawn };

              one.slots.add(slot);
              one.bare ||= slot === undefined && mark === undefined;
              values.set(key, one);
            }
          }
        };
        const subjects = elementsOf(prelude, parents, { axes, see });

        see(subjects, true);
        stack.push(subjects);
        named.push(...values.values());
      }

      prelude = '';
    } else if (char === '}') {
      stack.pop();
      prelude = '';
    } else {
      prelude = char === ';' ? '' : prelude + css.slice(at, end);
    }

    at = end;
  }

  return named;
}

/**
 * Holds an app's variants to its CSS, which no type sees: a sentence for each value with no rule,
 * and for each rule on a value nobody can write. For a test of the app's:
 *
 * ```ts
 * test('every variant has its rule', () => {
 *   assert.deepEqual(checkVariants(variants, css), []);
 * });
 * ```
 *
 * A rule counts when it is on the part's own `data-slot`, nested or in an `:is()` too, or on an
 * element whose slot it doesn't say (`[data-size='2xl']`, a `@custom-variant`), which may be any
 * part's. A tone for every part (`tone`) is one of the latter, `[data-tone='danger']`: one that only some
 * parts have a rule for is in the lists of those parts. A rule several parts share is needed
 * while one of them has the value. What stands under a slot the lists don't name, or on an element of
 * the app's own (`figure[data-size='small']`), isn't looked at.
 *
 * A value that is the slot's own look and so has no rule is said to be that in the list (`plain`).
 *
 * An axis of the app's own (`density`) is held the same way, by its `data-density`. A name no axis can
 * have is said too: one a part writes a state by (`open`, `side`), one that is a prop's already
 * (`title`, `width`), or one that is no attribute's (`rowGap`, for `row-gap`).
 */
export function checkVariants(variants: VariantLists, css: string): string[] {
  const { tone: tones = [], ...slots } = variants as Readonly<Record<string, SlotLists>> & {
    tone?: readonly string[];
  };
  const problems = new Set<string>();
  const axes = new Set(looks);

  for (const [slot, lists] of Object.entries(slots)) {
    for (const axis of Object.keys(lists)) {
      if (axis === 'plain' || axes.has(axis)) {
        continue;
      }

      if (stateNames.has(axis)) {
        problems.add(`${slot}: data-${axis} is a state's, so '${axis}' can't be an axis`);
      } else if (takenNames.has(axis)) {
        problems.add(`${slot}: '${axis}' is a prop's name already, so it can't be an axis`);
      } else if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(axis)) {
        problems.add(`${slot}: '${axis}' can't be an axis, as data-* is written in kebab-case`);
      } else {
        axes.add(axis);
      }
    }
  }

  const named = namedIn(css, axes);
  const drawn = named.filter((rule) => rule.drawn);
  const listOf = (slot: string, axis: string) =>
    slots[slot]?.[axis] as readonly string[] | undefined;

  /** The parts a rule on a slot is for: its own, and the one whose variant it shows. */
  const partsAt = (slot: string | undefined, axis: string) => {
    if (slot === undefined) {
      return [];
    }

    const part = looks.includes(axis) || takesOwn.has(slot) ? partOf[slot] : undefined;

    return part === undefined ? [slot] : [slot, part];
  };

  const stands = (rule: Named, part: string) =>
    [...rule.slots].some((slot) => partsAt(slot, rule.axis).includes(part));

  const check = (part: string, axis: string, values: readonly string[], plain?: string) => {
    const has = (value: string) =>
      named.some((rule) => {
        if (rule.axis !== axis || rule.value !== value) {
          return false;
        }

        if (axis !== 'tone') {
          return rule.drawn && (stands(rule, part) || rule.slots.has(undefined));
        }

        // The tone the others are told from is a part's own look, and no rule draws it:
        // `[data-tone]:not([data-tone='neutral'])`.
        return rule.bare || stands(rule, part) || (part === 'tone' && !rule.drawn);
      });

    for (const value of values) {
      if (value !== plain && !has(value)) {
        problems.add(`${part}: no rule for [data-${axis}='${value}']`);
      }
    }

    if (plain !== undefined && !values.includes(plain)) {
      problems.add(`${part}: its plain ${axis} '${plain}' isn't listed`);
    } else if (
      plain !== undefined &&
      drawn.some((rule) => rule.axis === axis && rule.value === plain && stands(rule, part))
    ) {
      problems.add(`${part}: a rule for [data-${axis}='${plain}'], which is said to be plain`);
    }
  };

  check('tone', 'tone', tones);

  for (const [slot, lists] of Object.entries(slots)) {
    for (const axis of axes) {
      check(slot, axis, listOf(slot, axis) ?? [], lists.plain?.[axis]);
    }
  }

  for (const { axis, value, slots: on, bare } of named) {
    // A slot that shows another part's size may have a variant's rule of its own, which isn't the part's.
    const known = [
      ...new Set(
        [...on].flatMap((slot) =>
          partsAt(slot, axis).filter((part) => part === slot || listOf(part, axis)),
        ),
      ),
    ].filter((part) => Object.hasOwn(slots, part));
    // A rule that says no slot is for any part of the lists.
    const parts = bare ? Object.keys(slots) : known;
    const listed =
      (axis === 'tone' && bare && tones.includes(value)) ||
      parts.some((slot) => (listOf(slot, axis) ?? (axis === 'tone' ? tones : [])).includes(value));

    if ((bare || known.length > 0) && !listed) {
      problems.add(
        `${bare ? 'any part' : known.join(', ')}: a rule for [data-${axis}='${value}'], which isn't listed`,
      );
    }
  }

  return [...problems];
}
