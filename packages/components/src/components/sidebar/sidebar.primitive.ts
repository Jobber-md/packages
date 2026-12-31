import {
  bindPanel,
  createChange,
  createController,
  createRovingFocus,
  createTypeahead,
  definePrimitive,
  direct,
  isRTL,
  isTypeaheadKey,
  labelOf,
  openAttrs,
} from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext } from '@ui-sdk/core';

import { followItem } from './sidebar-indicator.js';
import { sidebarCollapsed, sidebarNextValue, sidebarPreference } from './sidebar.preference.js';

/*
 * The sidebar's behaviour without React, as @ui-sdk/core is to @ui-sdk/react: the sidebar as
 * a whole (`sidebar`: folded or not, the phone's drawer) and its menu's tree (`sidebarNav`).
 * What it saves is sidebarPreference (sidebar.preference.ts). sidebar.tsx renders them.
 */

/** What a page or an agent can do with the sidebar: fold it to its icons, open the phone's drawer. */
export interface SidebarController {
  /** Folds or unfolds it from a tablet up, opens or closes the drawer on a phone, as the trigger does. */
  toggle: () => void;
  /**
   * The icon strip, from a tablet up, or the column of pages hidden (`collapsible="pages"`); false
   * where there is nothing to fold: on a phone, and in a section with no column.
   */
  setCollapsed: (collapsed: boolean) => boolean;
  /** The phone's drawer; false on a wider screen, which has none. */
  setDrawerOpen: (open: boolean) => boolean;
  isCollapsed: () => boolean;
  isDrawerOpen: () => boolean;
}

/** A handle for SidebarProvider's `controller`: create it once, outside a render. */
export function createSidebarController() {
  return createController<SidebarController>();
}

/** Why the drawer opened or closed: the trigger, the shortcut, an item chosen, the drawer itself, code. */
export type SidebarDrawerOpenReason =
  | 'trigger-press'
  | 'keyboard'
  | 'item-press'
  | 'dismiss'
  | 'imperative';

/** A page of a two-part menu, and the section it is in: SidebarPage tells the sidebar of each. */
export interface SidebarPlace {
  section: string;
  value: string;
}

/** The section the page is in: the first that has it, or none, for a page that is a section itself. */
export function sectionOf(places: readonly SidebarPlace[], page: string | null) {
  return places.find((place) => place.value === page)?.section ?? null;
}

/** How many pages a section has, of those that are in the page: one a reader may not open isn't. */
export function pagesOf(places: readonly SidebarPlace[], section: string | null) {
  return places.filter((place) => place.section === section).length;
}

export interface SidebarOptions {
  /** A phone: the drawer instead of the sidebar. React tells it the width, as sidebarNav's. */
  mobile?: boolean | undefined;
  /** Below 64rem, where `auto` is the strip. */
  tablet?: boolean | undefined;
  /** Never the icon strip: SidebarProvider's `collapsible="none"`. */
  fixed?: boolean | undefined;
  /** A rail and a column of pages beside it, which hides whole: SidebarProvider's `collapsible="pages"`. */
  pages?: boolean | undefined;
  drawerOpen?: boolean | undefined;
  defaultDrawerOpen?: boolean | undefined;
  onDrawerOpenChange?:
    | ((open: boolean, details: ChangeDetails<SidebarDrawerOpenReason>) => void)
    | undefined;
  controller?: SidebarController | undefined;
}

function initialSidebarState(options: SidebarOptions) {
  const width = {
    mobile: options.mobile ?? false,
    tablet: options.tablet ?? false,
    fixed: options.fixed ?? false,
  };
  const sidebar = sidebarPreference.initialState;

  return {
    ...width,
    pages: options.pages ?? false,
    /** The pages of a two-part menu, by their sections, and the one that is open. */
    places: [] as SidebarPlace[],
    current: null as string | null,
    sidebar,
    drawerOpen: options.drawerOpen ?? options.defaultDrawerOpen ?? false,
    /** The icon strip shows: the preference at this width. */
    collapsed: sidebarCollapsed(sidebar.value, width),
  };
}

type SidebarState = ReturnType<typeof initialSidebarState>;

/** The open section with a column of pages beside the rail: one page alone needs none. */
function sectionWithColumn({ places, current }: SidebarState) {
  const section = sectionOf(places, current);

  return section !== null && pagesOf(places, section) > 1 ? section : null;
}

type DrawerDetails = { reason: SidebarDrawerOpenReason; event?: Event };

/* What the preference's follow returns before it starts. */
const nothingToStop = () => {};

function createSidebarApi(context: PrimitiveContext<SidebarOptions, SidebarState, string>) {
  const { store } = context;
  const change = createChange(context);
  // The preference is followed while a part is in the page: the sidebar or its trigger.
  let followers = 0;
  let unfollow = nothingToStop;

  // The strip follows the preference and the width, whichever changes.
  context.onDestroy(
    store.subscribe(() => {
      const state = store.get();
      const collapsed = sidebarCollapsed(state.sidebar.value, state);

      if (collapsed !== state.collapsed) {
        store.set({ collapsed });
      }
    }),
  );

  const setDrawerOpen = (open: boolean, details: DrawerDetails = { reason: 'imperative' }) => {
    const state = store.get();

    if (!state.mobile || open === state.drawerOpen) {
      return false;
    }

    return change('drawerOpen', open, details);
  };

  const setCollapsed = (collapsed: boolean) => {
    const state = store.get();

    if (state.mobile || state.fixed) {
      return false;
    }

    if (!state.pages) {
      sidebarPreference.set(sidebarNextValue(collapsed, state));

      return true;
    }

    const section = sectionWithColumn(state);

    if (section === null) {
      return false;
    }

    /*
     * What has the focus may be about to go, the column with it inside or the button that shows it
     * (the shortcut and code can press neither): it goes to the button that takes the other's place.
     * Asked before the change, as the browser drops the focus of what isn't drawn.
     */
    const show = context.element('pages-show');
    const active = show?.ownerDocument.activeElement ?? null;
    const goes = collapsed
      ? context.element('pages', section)?.contains(active)
      : active !== null && active === show;

    sidebarPreference.set(sidebarNextValue(collapsed, state));

    if (goes) {
      (collapsed ? show : context.element('pages-hide', section))?.focus();
    }

    return true;
  };

  return {
    toggle: (details: DrawerDetails = { reason: 'imperative' }) => {
      const state = store.get();

      if (state.mobile) {
        setDrawerOpen(!state.drawerOpen, details);
      } else {
        setCollapsed(!state.collapsed);
      }
    },
    setCollapsed,
    setDrawerOpen,
    isCollapsed: () => store.get().collapsed,
    isDrawerOpen: () => store.get().drawerOpen,
    /** The current page of a two-part menu. */
    visit: (current: string | null) => store.set({ current }),
    /** A page of a two-part menu came, with its section, until the returned cleanup. */
    place(place: SidebarPlace) {
      store.set({ places: [...store.get().places, place] });

      return () => store.set({ places: store.get().places.filter((other) => other !== place) });
    },
    /** A part came into the page: the preference is followed until the last one leaves. */
    follow() {
      followers += 1;

      if (followers === 1) {
        unfollow = sidebarPreference.follow(store, 'sidebar');
      }

      return () => {
        followers -= 1;

        if (followers === 0) {
          unfollow();
        }
      };
    },
  };
}

/**
 * The sidebar as a whole, without React: folded to its icons from a tablet up (sidebarPreference,
 * on <html>), the phone's drawer open or closed, and the trigger that does either. Its api is what
 * a controller (`createSidebarController`) and an agent call: `toggle`, `setCollapsed`,
 * `setDrawerOpen`. The width is React's to tell (`mobile`, `tablet`), as sidebarNav's is; its
 * menu is sidebarNav.
 *
 * In a two-part menu (`pages`) what folds is the column of pages, which hides whole, and only in a
 * section that has one: SidebarPage tells it of the pages (`place`), SidebarSections which is open
 * (`visit`). The stylesheet hides it by `data-sidebar`, before the first paint; the focus is moved here.
 */
export const sidebar = definePrimitive({
  name: 'sidebar',
  options: {
    mobile: 'boolean',
    tablet: 'boolean',
    fixed: 'boolean',
    pages: 'boolean',
    drawerOpen: 'boolean',
    defaultDrawerOpen: 'boolean',
    onDrawerOpenChange: 'callback',
    controller: 'value',
  },
  controlled: ['drawerOpen'],
  state: initialSidebarState,
  sync: (options) => ({
    mobile: options.mobile ?? false,
    tablet: options.tablet ?? false,
    fixed: options.fixed ?? false,
    pages: options.pages ?? false,
    ...(options.drawerOpen === undefined ? {} : { drawerOpen: options.drawerOpen }),
  }),
  api: createSidebarApi,
  agent: { actions: ['toggle', 'setCollapsed', 'setDrawerOpen'] },
  slots: (slot) => ({
    // The <nav>: beside the page, or in the phone's drawer.
    root: slot<object, { collapsed: boolean }>({
      state: (state) => ({ collapsed: state.collapsed }),
      bind: (_el, { api }) => api.follow(),
    }),
    // The header's button: whether what it opens shows, the drawer or the labels.
    trigger: slot({
      attrs: (state) => ({
        'aria-expanded': String(state.mobile ? state.drawerOpen : !state.collapsed),
      }),
      bind: (_el, { api }) => api.follow(),
    }),
    // A section's column of pages. Out of reach at once as it hides, for a look that animates it out,
    // and before the focus goes into one that shows again. Written by hand, not as an attribute React
    // renders: a column whose section streams in late is hydrated against the server's HTML, which
    // knows neither the choice nor the width.
    pages: slot<{ value: string }>({
      props: { value: 'string' },
      bind(el, { store }) {
        const write = () => {
          el.inert = store.get().collapsed;
        };

        write();

        return store.subscribe(write);
      },
    }),
    'pages-hide': slot<{ value: string }>({
      props: { value: 'string' },
      attrs: () => ({ type: 'button' }),
      press: ({ api }) => api.setCollapsed(true),
    }),
    'pages-show': slot({
      attrs: () => ({ type: 'button' }),
      press: ({ api }) => api.setCollapsed(false),
    }),
  }),
});

/** Why sub-items opened or closed: the chevron, or the arrow keys. */
export type SidebarNavExpandedChangeReason = 'trigger-press' | 'list-navigation';

export interface SidebarNavOptions {
  /** The current page's item, by its `value`: `aria-current="page"`, and the tab stop. */
  current?: string | null | undefined;
  /**
   * The item whose page is the current one, where the pages are in a list of their own (the rail) or
   * may be closed (the phone's sections): `aria-current="true"`, and the tab stop. Null while it isn't
   * known yet, and left out by a menu whose items are all its pages.
   */
  section?: string | null | undefined;
  /** The parents whose sub-items are open, by their `value`. */
  expanded?: string[] | undefined;
  defaultExpanded?: string[] | undefined;
  onExpandedChange?:
    | ((expanded: string[], details: ChangeDetails<SidebarNavExpandedChangeReason>) => void)
    | undefined;
  /** In the phone's drawer: every parent open, and no strip. */
  drawer?: boolean | undefined;
  /** Below 64rem, where `auto` is the strip. */
  tablet?: boolean | undefined;
  /** Never the icon strip: SidebarProvider's `collapsible="none"`. */
  fixed?: boolean | undefined;
}

/** What an item says about itself; the menu's parts pass it. */
export interface SidebarNavItemProps {
  /** Its key in the tree, unique. */
  value: string;
  /** The page it opens, when not its `value`: a flyout's entries repeat the parent's sub-items. */
  page?: string | undefined;
  /** The parent's `value`, for a sub-item. */
  parent?: string | undefined;
  /** Where a sub-item is: the list under its parent, or the strip's flyout. */
  place?: 'panel' | 'flyout' | undefined;
  /** A parent of sub-items. */
  branch?: boolean | undefined;
}

/** A parent's parts beside its item: the sub, the chevron, the list, the flyout. */
interface BranchProps {
  value: string;
}

function initialState(options: SidebarNavOptions) {
  return {
    current: options.current ?? null,
    section: options.section ?? null,
    /** Its items are sections, whose pages may be elsewhere. */
    sections: options.section !== undefined,
    expanded: options.expanded ?? options.defaultExpanded ?? [],
    /** Closed lists still animating out. */
    exiting: [] as string[],
    drawer: options.drawer ?? false,
    tablet: options.tablet ?? false,
    fixed: options.fixed ?? false,
    sidebar: sidebarPreference.initialState,
    /** The roving tab stop. */
    focused: null as string | null,
    /** Whether `tabindex` follows the roving stop yet, or is still the server's (`settle`). */
    settled: false,
    /** The parent the focus is in, whose flyout shows in the strip. */
    flyout: null as string | null,
    /** The parent whose flyout Escape or ← put away. */
    dismissed: null as string | null,
  };
}

type SidebarNavState = ReturnType<typeof initialState>;

/** The icon strip: the sidebar closed (or `auto` on a tablet), and not the drawer. */
function inStrip(state: SidebarNavState) {
  return sidebarCollapsed(state.sidebar.value, {
    mobile: state.drawer,
    tablet: state.tablet,
    fixed: state.fixed,
  });
}

function isOpen(state: SidebarNavState, key: string) {
  return state.drawer || state.expanded.includes(key);
}

/** In the strip: the flyout shows, the focus being on its icon or in it. */
function flyoutShows(state: SidebarNavState, key: string) {
  return inStrip(state) && state.flyout === key && state.dismissed !== key;
}

/** A parent's `aria-expanded`: none in the drawer, where it can't close. */
function expandedOf(state: SidebarNavState, key: string) {
  if (state.drawer) {
    return undefined;
  }

  return inStrip(state) ? flyoutShows(state, key) : isOpen(state, key);
}

/** Whether an item shows now: a sub-item only while its list (or, in the strip, its flyout) does. */
function shows(state: SidebarNavState, props: SidebarNavItemProps) {
  if (props.parent === undefined) {
    return true;
  }

  if (props.place === 'flyout') {
    return flyoutShows(state, props.parent);
  }

  return !inStrip(state) && isOpen(state, props.parent);
}

function stringOf(value: boolean | undefined) {
  return value === undefined ? undefined : String(value);
}

/** The section the current page is in, which may be keyed as that page is. */
function isSection(state: SidebarNavState, key: string, props: SidebarNavItemProps) {
  return state.section === key && props.parent === undefined;
}

function isCurrent(state: SidebarNavState, key: string, props: SidebarNavItemProps) {
  return (
    state.current !== null && (props.page ?? key) === state.current && !isSection(state, key, props)
  );
}

/** How far the flyout keeps from the window's edges, and from the icon (as the tooltips). */
const FLYOUT_MARGIN = 8;
const FLYOUT_OFFSET = 10;

/** The flyout's border and padding: its first entry stands level with the parent's row. */
const FLYOUT_INSET = 9;

/** Puts the flyout beside the parent's row, inside the window: its place goes in CSS variables. */
function placeFlyout(sub: HTMLElement) {
  const flyout = sub.querySelector<HTMLElement>(':scope > [data-slot=sidebar-nav-flyout]');

  if (!flyout) {
    return;
  }

  const row = sub.getBoundingClientRect();
  const lowest = window.innerHeight - flyout.offsetHeight - FLYOUT_MARGIN;
  const top = Math.max(FLYOUT_MARGIN, Math.min(row.top - FLYOUT_INSET, lowest));

  // Toward the page: the right of a sidebar at the start of a left-to-right page, the left
  // of one at its end, and the other way round in a right-to-left one.
  const rtl = getComputedStyle(sub).direction === 'rtl';
  const end = sub.closest('[data-slot=sidebar]')?.getAttribute('data-side') === 'end';
  const left =
    rtl === end ? row.right + FLYOUT_OFFSET : row.left - FLYOUT_OFFSET - flyout.offsetWidth;

  sub.style.setProperty('--sidebar-flyout-top', `${top}px`);
  sub.style.setProperty('--sidebar-flyout-left', `${left}px`);
}

/** The menu's api: the tree's keys, its tab stop, and the lists that open and close. */
function createApi(context: PrimitiveContext<SidebarNavOptions, SidebarNavState, string>) {
  const { store } = context;
  const change = createChange(context);
  const typeahead = createTypeahead();

  // Lists open with the page don't animate; the ones that open later do.
  let ready = false;

  /** The item the tab stop belongs on: the current page's, or its parent's while it is hidden. */
  function home() {
    const state = store.get();

    for (const part of context.parts()) {
      const props = part.props as SidebarNavItemProps;

      if (part.slot !== 'item' || props.place === 'flyout' || !isCurrent(state, part.key, props)) {
        continue;
      }

      return props.parent !== undefined && !shows(state, props) ? props.parent : part.key;
    }

    // Its page is in another list, or in one that is closed.
    return state.section !== null && context.element('item', state.section) ? state.section : null;
  }

  /**
   * The item the indicator stands over: the current page's, or its parent while that one is
   * hidden. A closed list has no items in the page; its flyout, which repeats them, still says
   * whose they are.
   */
  function indicated() {
    const shown = home();

    if (shown !== null) {
      return shown;
    }

    const state = store.get();

    for (const part of context.parts()) {
      const props = part.props as SidebarNavItemProps;

      if (part.slot === 'item' && props.place === 'flyout' && isCurrent(state, part.key, props)) {
        return props.parent ?? null;
      }
    }

    return null;
  }

  // Items come and go without the store: a list opens, a later Suspense boundary hydrates.
  const itemListeners = new Set<() => void>();

  function itemsChanged() {
    for (const listener of itemListeners) {
      listener();
    }
  }

  /*
   * Items in a later Suspense boundary hydrate after the first ones have bound, and by then the
   * roving focus has put the stop on an item that is there: the first, while the current page's
   * is still to come. Rendered by the stop, the current page's item would hydrate with -1 against
   * the server's 0. So `tabindex` stays the server's (the current page's item, or the first while
   * none is current) until the stop can't be wrong: the current page's item is there, or the
   * page has all its HTML and none of it is an item still to hydrate, or the focus comes into the
   * menu. The roving focus moves as before meanwhile; only what `tabindex` says waits.
   */
  function settle() {
    if (!store.get().settled) {
      store.set({ settled: true });
    }
  }

  /** Settles the tab stop when it can't be wrong any more; called as each item binds. */
  function trySettle() {
    const state = store.get();

    if (state.settled) {
      return;
    }

    if (state.current === null || home() !== null) {
      settle();
      return;
    }

    // More HTML may still stream in, with the current page's item in it.
    if (document.readyState === 'loading') {
      return;
    }

    const root = context.element('root');
    const bound = new Set<HTMLElement | undefined>();

    for (const part of context.parts()) {
      if (part.slot === 'item') {
        bound.add(context.element('item', part.key));
      }
    }

    // A boundary's HTML may wait outside the menu, in a hidden element at the end of the body,
    // until React puts it in place (React 19 reveals boundaries in batches): an item there that
    // isn't in another tree may be ours.
    const waiting = [
      ...document.querySelectorAll<HTMLElement>('[role="treeitem"][aria-current="page"]'),
    ].some((el) => {
      const tree = el.parentElement?.closest('[role="tree"]');

      return !bound.has(el) && (tree === root || tree === null || tree === undefined);
    });

    if (!waiting) {
      settle();
    }
  }

  const roving = createRovingFocus<SidebarNavState, SidebarNavItemProps>(context, {
    slot: 'item',
    key: 'focused',
    // Tab comes back to the item focused last, as in ui-sdk's tree: with `remember: false`
    // the stop would stay on the current page while the focus is elsewhere in the tree, and
    // Tab from an item above it would land on it instead of leaving the menu.
    focusable: (item) => shows(store.get(), item.props),
    preferred: (item) => item.key === home(),
    // The server's HTML: the current page's item, or the first one while none is current.
    claims: (state, item) =>
      shows(state, item.props) &&
      // Which section the page is in is only known once the pages are there: the first has the stop.
      (state.current === null ||
        state.sections ||
        (item.props.place !== 'flyout' && isCurrent(state, item.key, item.props))),
  });

  // The open lists the store last told of. A controlled `expanded` is rendered before it gets here.
  let shown = store.get().expanded;
  let page = store.get().current;
  let section = store.get().section;

  context.onDestroy(
    store.subscribe(() => {
      const { expanded, exiting, drawer, current, section: open } = store.get();

      // Another page: Tab comes into the menu on it again.
      if (current !== page) {
        const stop = home();

        page = current;

        if (stop !== null) {
          roving.remember(stop);
        }
      }

      // The pages came, and with them which section is open: the stop goes there, unless a reader is
      // in the menu already.
      if (open !== section) {
        section = open;
        settleOnSection();
      }

      if (expanded === shown) {
        return;
      }

      // A list that closes stays in the page until it has animated out.
      const closed = drawer ? [] : shown.filter((key) => !expanded.includes(key));
      const next = [...exiting.filter((key) => !expanded.includes(key)), ...closed];

      shown = expanded;
      store.set({ exiting: [...new Set(next)] });
    }),
  );

  function settleOnSection() {
    const root = context.element('root');
    const stop = home();

    if (stop !== null && !root?.contains(root.ownerDocument.activeElement)) {
      roving.remember(stop);
      settle();
    }
  }

  function setExpanded(
    key: string,
    open: boolean,
    reason: SidebarNavExpandedChangeReason,
    event?: Event,
  ) {
    const { expanded } = store.get();
    const next = open ? [...expanded, key] : expanded.filter((other) => other !== key);

    change('expanded', next, event ? { reason, event } : { reason });
  }

  /**
   * Focuses an item, and puts the flyout where the focus goes: its own parent's, or none.
   * The sub's focusin and focusout say it too, later; Tab and the pointer have only those.
   */
  function focus(key: string) {
    const { dismissed } = store.get();
    const props = context.props<SidebarNavItemProps>('item', key);
    const flyout = props?.branch ? key : props?.place === 'flyout' ? (props.parent ?? null) : null;

    roving.focus(key);
    store.set({ flyout, dismissed: dismissed === flyout ? dismissed : null });
  }

  function firstChild(parent: string, place: 'panel' | 'flyout') {
    return roving
      .items()
      .find((item) => item.props.parent === parent && (item.props.place ?? 'panel') === place);
  }

  /** → on an item: open a parent, or go into its first sub-item. */
  function enter(key: string, props: SidebarNavItemProps, event: KeyboardEvent) {
    const state = store.get();
    const open = expandedOf(state, key);

    if (!props.branch || open === undefined) {
      return;
    }

    if (!open) {
      if (inStrip(state)) {
        store.set({ flyout: key, dismissed: null });
      } else {
        setExpanded(key, true, 'list-navigation', event);
      }

      return;
    }

    const child = firstChild(key, inStrip(state) ? 'flyout' : 'panel');

    if (child) {
      focus(child.key);
    }
  }

  /** ← on an item: back to the parent, or close a parent. */
  function leave(key: string, props: SidebarNavItemProps, event: KeyboardEvent) {
    const state = store.get();

    if (props.parent !== undefined) {
      focus(props.parent);
      return;
    }

    if (!props.branch || expandedOf(state, key) !== true) {
      return;
    }

    if (inStrip(state)) {
      store.set({ dismissed: key });
    } else {
      setExpanded(key, false, 'list-navigation', event);
    }
  }

  /** Escape in the strip puts a flyout away; from inside it, focus goes back to the icon. */
  function dismiss(key: string, props: SidebarNavItemProps) {
    const state = store.get();

    if (!inStrip(state)) {
      return false;
    }

    // Focus first: the flyout it leaves goes invisible, which would drop the focus to the page.
    if (props.place === 'flyout' && props.parent !== undefined) {
      focus(props.parent);
      store.set({ dismissed: props.parent });
      return true;
    }

    if (props.branch && state.dismissed !== key) {
      store.set({ dismissed: key });
      return true;
    }

    return false;
  }

  function search(event: KeyboardEvent, el: HTMLElement) {
    if (!isTypeaheadKey(event) || (event.key === ' ' && !typeahead.active())) {
      return;
    }

    const items = roving.items();
    const index = typeahead(
      event.key,
      items.map((item) => labelOf(item.el)),
      items.findIndex((item) => item.el === el),
    );
    const match = items[index];

    if (match) {
      event.preventDefault();
      focus(match.key);
    }
  }

  /** The parents of sub-items, by their `value` and what they say: what an agent opens and closes. */
  function branches() {
    const found: { value: string; label: string }[] = [];

    for (const part of context.parts()) {
      const props = part.props as SidebarNavItemProps;

      if (part.slot === 'item' && props.branch && props.place !== 'flyout') {
        const el = context.element('item', part.key);

        found.push({ value: part.key, label: (el && labelOf(el)) || part.key });
      }
    }

    return found;
  }

  /** A parent named by its `value` or its label, as an agent names it; an error lists them. */
  function branchOf(name: string) {
    const all = branches();
    const wanted = name.trim().toLowerCase();
    const match = all.find(
      (branch) => branch.value === name || branch.label.trim().toLowerCase() === wanted,
    );

    if (!match) {
      throw new Error(
        `No section "${name}" with sub-items. Its sections: ${all.map((branch) => branch.label).join(', ')}.`,
      );
    }

    return match.value;
  }

  /** An agent's open or close of a parent's sub-items; false when it already was. */
  function setOpen(name: string, open: boolean) {
    const key = branchOf(name);

    if (store.get().expanded.includes(key) === open) {
      return false;
    }

    setExpanded(key, open, 'trigger-press');

    return true;
  }

  return {
    roving,
    isOpen,
    /**
     * Whether a list is in the page: open, or closed and still animating out. React renders a
     * controlled `expanded` before the store has it, and `exiting` only follows then: a list that
     * is closed in that render and still in `shown` is on its way out, or React would take it off
     * the page with nothing left to animate. (ui-sdk's own Tree does this with `deriveFromOptions`,
     * which it doesn't export: checked on 0.1.0-beta.26.)
     */
    inPage: (state: SidebarNavState, key: string) =>
      isOpen(state, key) || state.exiting.includes(key) || shown.includes(key),
    expandedOf,
    branches,
    /** Opens a parent's sub-items, named by its `value` or its label. */
    expand: (name: string) => setOpen(name, true),
    /** Closes a parent's sub-items, named by its `value` or its label. */
    collapse: (name: string) => setOpen(name, false),
    isCurrent,
    /** Opens the section the reader has come to, with no change of theirs to tell of. */
    reveal(key: string) {
      const { expanded } = store.get();

      if (!expanded.includes(key)) {
        store.set({ expanded: [...expanded, key] });
      }
    },
    inStrip,
    indicated,
    itemsChanged,
    /** Keeps the indicator over the item it belongs to, until the returned cleanup. */
    indicate: (el: HTMLElement) =>
      followItem(el, {
        item: () => {
          const key = indicated();

          return key === null ? undefined : context.element('item', key);
        },
        strip: () => inStrip(store.get()),
        subscribe: (listener) => {
          const unsubscribe = store.subscribe(listener);

          itemListeners.add(listener);

          return () => {
            unsubscribe();
            itemListeners.delete(listener);
          };
        },
      }),
    toggle: (key: string, event?: Event) =>
      setExpanded(key, !store.get().expanded.includes(key), 'trigger-press', event),
    opening: () => (ready ? ('animate' as const) : ('mount' as const)),
    ready: () => {
      ready = true;
    },
    exited: (key: string) =>
      store.set({ exiting: store.get().exiting.filter((other) => other !== key) }),
    item: (key: string) => context.element('item', key),
    settle,
    trySettle,
    /** An item's `tabindex`: the server's until the stop has settled, the roving stop's after. */
    tabIndex: (state: SidebarNavState, part: Parameters<typeof roving.tabIndex>[1]) =>
      roving.tabIndex(state.settled ? state : { ...state, focused: null }, part),
    keydown(event: KeyboardEvent, el: HTMLElement, key: string, props: SidebarNavItemProps) {
      const modified = event.altKey || event.ctrlKey || event.metaKey;

      if (event.defaultPrevented) {
        return;
      }

      const rtl = isRTL(el);

      // A key that moves starts the next typed search afresh.
      if (!modified && event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
        event.preventDefault();
        typeahead.reset();
        enter(key, props, event);
        return;
      }

      if (!modified && event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
        event.preventDefault();
        typeahead.reset();
        leave(key, props, event);
        return;
      }

      if (!modified && event.key === 'Escape') {
        typeahead.reset();

        if (dismiss(key, props)) {
          event.preventDefault();
        }

        return;
      }

      const moved = roving.keydown(event, el);

      if (moved) {
        typeahead.reset();
        focus(moved.key);
        return;
      }

      search(event, el);
    },
    /** The focus came into a parent: in the strip, its flyout shows. */
    entered(key: string) {
      store.set({ flyout: key });
    },
    /** The pointer or the focus left a parent: its flyout shows again on the next visit. */
    left(key: string, by: 'pointer' | 'focus') {
      const { flyout, dismissed } = store.get();

      store.set({
        dismissed: dismissed === key ? null : dismissed,
        flyout: by === 'focus' && flyout === key ? null : flyout,
      });
    },
  };
}

/**
 * The sidebar's menu as a navigation tree (the WAI-ARIA tree view, as ui-sdk's Tree with
 * mode="none"): the whole menu is one tab stop, on the current page from the server's HTML
 * on and after every navigation, and the arrow keys move inside it. Its items are the links
 * themselves (`treeitem`), so Enter follows them and a link stays a link for the browser.
 *
 * ```
 * ↑ ↓          the next or previous item that shows
 * → ←          open a parent, then into its first sub-item; close it, or back to the parent
 * Home End     the first or last item
 * letters      the next item whose label starts with them
 * ```
 *
 * In the icon strip a parent's sub-items fold away and its flyout lists them beside the
 * icon instead. The flyout shows while the focus is on the icon or in it, so the parent
 * is open then: → moves into it, ← and Escape come back to the icon, and on the icon they
 * put it away (→ brings it back) until the pointer or the focus leaves. In the phone's
 * drawer (`drawer`) every parent is open and stays so: no `aria-expanded` there. The strip
 * is the sidebar's preference, followed here, at the width React tells it (`tablet`).
 *
 * A two-part menu (SidebarSections) is made of it too, always `fixed`: the rail, a tree of the
 * sections alone, each column of pages, a tree of its own, and the phone's, sections that open.
 */
export const sidebarNav = definePrimitive({
  name: 'sidebar-nav',
  options: {
    current: 'string',
    section: 'string',
    expanded: 'list',
    defaultExpanded: 'list',
    onExpandedChange: 'callback',
    drawer: 'boolean',
    tablet: 'boolean',
    fixed: 'boolean',
  },
  controlled: ['expanded'],
  state: initialState,
  sync: (options) => ({
    current: options.current ?? null,
    section: options.section ?? null,
    drawer: options.drawer ?? false,
    tablet: options.tablet ?? false,
    fixed: options.fixed ?? false,
    ...(options.expanded === undefined ? {} : { expanded: options.expanded }),
  }),
  api: createApi,
  // An agent opens and closes the sections with sub-items by name; the links it follows itself.
  // The bridge lists the items from the page (the tree's), so no `items` here.
  agent: { actions: ['expand', 'collapse'] },
  slots: (slot) => ({
    root: slot({
      role: 'tree',
      keys: { none: 'Its items handle the keys.' },
      on: {
        // A focus in the menu has its stop: the roving focus's from here on.
        focusin: (_event, { api }) => api.settle(),
      },
      bind: (el, part) => {
        const unfollow = sidebarPreference.follow(part.store, 'sidebar');
        const frame = requestAnimationFrame(() => part.api.ready());
        const loaded = () => part.api.trySettle();

        // The page's last HTML may hold no item still to hydrate: the stop settles then.
        el.ownerDocument.addEventListener('DOMContentLoaded', loaded);

        return () => {
          unfollow();
          cancelAnimationFrame(frame);
          el.ownerDocument.removeEventListener('DOMContentLoaded', loaded);
        };
      },
    }),
    item: slot<SidebarNavItemProps>({
      props: {
        value: 'string',
        page: 'string',
        parent: 'string',
        place: 'string',
        branch: 'boolean',
      },
      role: 'treeitem',
      focus: 'roving',
      press: { none: 'A link follows itself; Enter clicks it.' },
      keys: [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
        'Escape',
        'typeahead',
      ],
      attrs: (state, part) => {
        const current = part.api.isCurrent(state, part.key, part.props);

        return {
          tabindex: part.api.tabIndex(state, part),
          'aria-level': part.props.parent === undefined ? '1' : '2',
          'aria-expanded': part.props.branch
            ? stringOf(part.api.expandedOf(state, part.key))
            : undefined,
          'aria-current': current
            ? 'page'
            : isSection(state, part.key, part.props)
              ? 'true'
              : undefined,
          'data-active': current ? '' : undefined,
        };
      },
      on: {
        keydown: (event, { el, key, props, api }) => {
          if (el) {
            api.keydown(event, el, key, props);
          }
        },
      },
      bind: (el, part) => {
        const unbind = part.api.roving.bind(el, part);

        part.api.trySettle();
        part.api.itemsChanged();

        return () => {
          unbind();
          part.api.itemsChanged();
        };
      },
    }),
    // The parent's row and what hangs off it. Not a role: the item is the tree's node.
    sub: slot<BranchProps>({
      props: { value: 'string' },
      // Written at once, before → moves the focus into the flyout it shows again.
      direct: direct(['data-flyout-dismissed']),
      attrs: (state, part) => ({
        ...openAttrs(part.api.isOpen(state, part.key)),
        'data-flyout-dismissed': state.dismissed === part.key ? '' : undefined,
      }),
      on: {
        pointerenter: (_event, { el }) => {
          if (el) {
            placeFlyout(el);
          }
        },
        focusin: (_event, { el, key, api }) => {
          if (el) {
            placeFlyout(el);
          }

          api.entered(key);
        },
        pointerleave: (_event, { key, api }) => api.left(key, 'pointer'),
        focusout: (event, { el, key, api }) => {
          if (el && !el.contains(event.relatedTarget as Node | null)) {
            api.left(key, 'focus');
          }
        },
      },
    }),
    // The chevron, for the pointer: the keyboard opens and closes with → and ←, and the
    // item's `aria-expanded` says it, as ui-sdk's tree indicator does.
    indicator: slot<BranchProps>({
      props: { value: 'string' },
      attrs: (state, part) => ({
        'aria-hidden': 'true',
        ...openAttrs(part.api.isOpen(state, part.key)),
      }),
      press: ({ key, api }, event) => api.toggle(key, event),
    }),
    // SidebarIndicator, over the current page's item (sidebar-indicator.ts). Not `indicator`, which
    // is the chevron's; sidebar.tsx gives it its own `data-slot`, `sidebar-indicator`.
    // Its `value` tells two of them apart, the content's and the footer's.
    current: slot<{ value: string }>({
      props: { value: 'string' },
      attrs: () => ({ 'aria-hidden': 'true' }),
      bind: (el, { api }) => api.indicate(el),
    }),
    panel: slot<BranchProps>({
      props: { value: 'string' },
      role: 'group',
      present: (state, part) => part.api.inPage(state, part.key),
      // Folded away in the strip, where the flyout stands for it: out of reach there too.
      attrs: (state, part) => ({
        ...openAttrs(part.api.isOpen(state, part.key)),
        inert: part.api.inStrip(state) ? '' : undefined,
      }),
      bind: (el, part) =>
        bindPanel(el, {
          size: (panel, height) => panel.style.setProperty('--sidebar-nav-panel-height', height),
          isOpen: () => part.api.isOpen(part.store.get(), part.key),
          isExiting: () => part.store.get().exiting.includes(part.key),
          isFindable: () => false,
          opening: () => part.api.opening(),
          reveal: () => {},
          trigger: () => part.api.item(part.key),
          subscribe: (listener) => part.store.subscribe(listener),
          settled: () => {},
          exited: () => part.api.exited(part.key),
        }),
    }),
    flyout: slot<BranchProps>({
      props: { value: 'string' },
      role: 'group',
    }),
  }),
});
