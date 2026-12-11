import { animateIn, animateOut, createChange, definePrimitive, openAttrs } from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext } from '@ui-sdk/core';

/** Why the bar opened or closed: its × pressed, Escape inside it, the page's own code or an agent. */
export type ActionBarOpenChangeReason = 'clear-press' | 'escape-key' | 'imperative';

export interface ActionBarOptions {
  /**
   * Whether it shows: `chosen.length > 0`. The page holds it, as it holds the chosen rows the
   * bar stands for, so there is no `defaultOpen`.
   */
  open?: boolean | undefined;
  /**
   * The bar asks to close: its × or Escape inside it. A page that holds `open` lets go of the
   * chosen rows here, and the bar leaves once `open` turns false.
   */
  onOpenChange?:
    | ((open: boolean, details: ChangeDetails<ActionBarOpenChangeReason>) => void)
    | undefined;
  /** Once it has risen into place, or has left the page, its animation finished. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
}

function initialState(options: ActionBarOptions) {
  const open = options.open ?? false;

  return {
    open,
    /** In the page: while open, and while it leaves. */
    shown: open,
  };
}

type ActionBarState = ReturnType<typeof initialState>;

function createApi(context: PrimitiveContext<ActionBarOptions, ActionBarState, string>) {
  const { store } = context;
  const change = createChange(context);

  // Opening puts it in the page at once; closing takes it out once its exit has played (settle).
  context.onDestroy(
    store.subscribe(() => {
      const { open, shown } = store.get();

      if (open && !shown) {
        store.set({ shown: true });
      }
    }),
  );

  const setOpen = (
    open: boolean,
    reason: ActionBarOpenChangeReason = 'imperative',
    event?: Event,
  ) => {
    if (open === store.get().open) {
      return false;
    }

    return change('open', open, { reason, ...(event && { event }) });
  };

  return {
    setOpen,
    /** Lets go of the chosen rows, as its × does: the page hears `onOpenChange(false)`. */
    clear: (event?: Event) => setOpen(false, 'clear-press', event),
    /** Its entrance or its exit has finished. */
    settle(open: boolean) {
      if (!open) {
        store.set({ shown: false });
      }

      context.options().onOpenChangeComplete?.(open);
    },
  };
}

/**
 * The bar of chosen rows without React: whether it shows (`open`, held by the page), its ×
 * and Escape asking to close, and its entrance and exit, played by animateIn and animateOut so
 * it stays in the page until it has gone. action-bar.tsx renders it.
 */
export const actionBar = definePrimitive({
  name: 'action-bar',
  options: {
    open: 'boolean',
    onOpenChange: 'callback',
    onOpenChangeComplete: 'callback',
  },
  controlled: ['open'],
  state: initialState,
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api: createApi,
  agent: { actions: ['clear'] },
  slots: (slot) => ({
    // Only places the bar: sticky to the bottom of the page's scrolling area.
    dock: slot({
      present: (state) => state.shown,
    }),
    // The panel, a region named by the page; it rises in and fades out.
    root: slot({
      present: (state) => state.shown,
      attrs: (state) => openAttrs(state.open),
      on: {
        keydown: (event, { el, api }) => {
          const target = event.target as Element;

          // A menu or popover open inside the bar closes first: Escape is its own.
          if (
            !el ||
            event.key !== 'Escape' ||
            event.defaultPrevented ||
            target.closest('[popover], dialog') !== el.closest('[popover], dialog')
          ) {
            return;
          }

          event.preventDefault();
          api.setOpen(false, 'escape-key', event);
        },
      },
      bind: (el, { api, store }) => {
        // Where focus came from into the bar: it goes back there when the bar leaves.
        let cameFrom: HTMLElement | null = null;
        let open = store.get().open;
        let stop = animateIn(el, () => api.settle(true));

        const remember = (event: FocusEvent) => {
          const from = event.relatedTarget;

          if (from instanceof HTMLElement && !el.contains(from)) {
            cameFrom = from;
          }
        };

        const unsubscribe = store.subscribe(() => {
          const next = store.get().open;

          if (next === open) {
            return;
          }

          open = next;
          stop();

          if (open) {
            stop = animateIn(el, () => api.settle(true));

            return;
          }

          // A leaving bar is inert, so focus inside it would fall to the page's body.
          if (el.contains(document.activeElement) && cameFrom?.isConnected) {
            cameFrom.focus({ preventScroll: true });
          }

          stop = animateOut(el, () => api.settle(false));
        });

        el.addEventListener('focusin', remember);

        return () => {
          el.removeEventListener('focusin', remember);
          unsubscribe();
          stop();
        };
      },
    }),
    // The ×: lets go of the chosen rows.
    clear: slot({
      // Button's own `data-slot` wins over the part's, so the bar's CSS finds it by this.
      attrs: () => ({ 'data-action-bar-clear': '' }),
      press: ({ api }, event) => {
        api.clear(event);
      },
    }),
  }),
});
