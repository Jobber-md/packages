import { definePrimitive, direct, elements } from '@ui-sdk/core';

/** How far below the top of the scrolling box a heading counts as reached, by default. */
const OFFSET = 32;

export interface ContentsOptions {
  /** How far below the top of the scrolling box a heading counts as reached; 32 px by default. */
  offset?: number | undefined;
}

interface ContentsState {
  current: string | null;
}

/** A link's part is keyed by its `href`, as `value`: parts of a slot without a key are one. */
export interface ContentsLinkPartProps {
  value: string;
}

/** The id a link points at: `#a%20b` → `a b`; null for a link elsewhere. */
function targetOf(href: string | undefined) {
  return href?.startsWith('#') ? decodeURIComponent(href.slice(1)) : null;
}

/** The nearest ancestor that scrolls vertically, or null for the window. */
function scrollBoxOf(element: HTMLElement) {
  for (let box = element.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box);

    if (overflowY === 'auto' || overflowY === 'scroll') {
      return box;
    }
  }

  return null;
}

/** Whether a box, or the window, has scrolled to its end; never for one that doesn't scroll. */
function atEnd(scrollBox: HTMLElement | null) {
  const box = scrollBox ?? document.documentElement;

  // A pixel of slack: a zoomed page's scrollTop is a fraction short of the end.
  return box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
}

/**
 * A page's contents without React, as @ui-sdk/core is to @ui-sdk/react: which heading is
 * being read. contents.tsx renders it.
 *
 * The heading being read is the last one whose top has passed a line `offset` px below the
 * top of the box that scrolls it (the window, or an app's content area that scrolls on its
 * own), or the first while none has. At the end of the scroll it is the last heading: a short
 * last section never reaches the line, as the page ends before it. Its link gets `aria-current="location"`, which core
 * keeps current on the element (`direct`): the state changes only when another heading is
 * reached, scrolling re-renders nothing, and nothing changes in a context after hydration. The headings are found by the links' `#id`s, so the contents and the
 * article stay apart in the markup; scrolling is heard on the document in the capture
 * phase, as a scroll doesn't bubble.
 */
export const contents = definePrimitive({
  name: 'contents',
  options: { offset: 'number' },
  state: (_options: ContentsOptions): ContentsState => ({ current: null }),
  api: (context) => ({
    /** Marks the heading being read, from where the headings stand now. */
    update() {
      const headings = elements(context, 'link').flatMap(({ key }) => {
        const id = targetOf(key);
        const heading = id === null ? null : document.getElementById(id);

        return heading ? [heading] : [];
      });

      const first = headings[0];

      if (!first) {
        context.store.set({ current: null });

        return;
      }

      const box = scrollBoxOf(first);
      const line =
        Math.max(box?.getBoundingClientRect().top ?? 0, 0) + (context.options().offset ?? OFFSET);
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top <= line);

      const current = ((atEnd(box) ? headings.at(-1) : passed.at(-1)) ?? first).id;

      if (context.store.get().current !== current) {
        context.store.set({ current });
      }
    },
  }),
  slots: (slot) => ({
    root: slot({
      bind: (_el, part) => {
        let frame = 0;

        const onChange = () => {
          frame ||= requestAnimationFrame(() => {
            frame = 0;
            part.api.update();
          });
        };

        // After the links bind, so the first mark finds them all.
        onChange();
        document.addEventListener('scroll', onChange, { capture: true, passive: true });
        window.addEventListener('resize', onChange, { passive: true });

        return () => {
          document.removeEventListener('scroll', onChange, { capture: true });
          window.removeEventListener('resize', onChange);
          cancelAnimationFrame(frame);
        };
      },
    }),
    link: slot<ContentsLinkPartProps>({
      props: { value: 'string' },
      direct: direct(['aria-current']),
      attrs: (state, part) => ({
        'aria-current':
          state.current !== null && targetOf(part.key) === state.current ? 'location' : undefined,
      }),
    }),
  }),
});
