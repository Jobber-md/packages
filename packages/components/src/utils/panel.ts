import { useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';

/*
 * What opens and closes under a trigger: an Accordion's panel and a Collapsible's. `starting` is on
 * the page at height 0 (data-starting-style), `opening` grows to its measured height, `open` is at
 * `auto`; `closing` is held at its measured height, `ending` shrinks to 0 (data-ending-style), and
 * `closed` is out of the page or hidden. The height is --<name>-panel-height, written on the element
 * as it's measured: unset, the panel is as tall as its content. --<name>-panel-width is the same for
 * one that opens sideways.
 */
type Phase = 'starting' | 'opening' | 'open' | 'closing' | 'ending' | 'closed';

/** Waits for the element's transitions to end, unless the effect is cleaned up first. */
function afterMotion(element: HTMLElement, then: () => void) {
  let live = true;

  // A frame first, so the transition the new attributes start is running when it's read.
  const frame = requestAnimationFrame(() => {
    void Promise.allSettled(element.getAnimations().map((animation) => animation.finished)).then(
      () => live && then(),
    );
  });

  return () => {
    live = false;
    cancelAnimationFrame(frame);
  };
}

function hold(element: HTMLElement, name: string) {
  element.style.setProperty(`--${name}-panel-height`, `${element.scrollHeight}px`);
  element.style.setProperty(`--${name}-panel-width`, `${element.scrollWidth}px`);
}

function release(element: HTMLElement, name: string) {
  element.style.removeProperty(`--${name}-panel-height`);
  element.style.removeProperty(`--${name}-panel-width`);
}

export type PanelOptions = {
  /** Whose panel it is: names the variables its size is written in. */
  name: 'accordion' | 'collapsible';
  open: boolean;
  /** Closed, it stays findable (`hidden="until-found"`). */
  findable: boolean;
  /** Find in page landed in the closed panel: opens it. */
  onFound: (event: Event) => void;
  /** Runs once it has finished opening or closing. */
  onComplete: (open: boolean) => void;
  /** Takes the focus the closing panel held. */
  trigger: () => HTMLElement | null;
};

/** The panel's motion, and what it writes on the element, which `setPanel` is the ref of. */
export function usePanel({ name, open, findable, onFound, onComplete, trigger }: PanelOptions) {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  // Set by find in page, which opens the panel without the motion.
  const [found, setFound] = useState(false);
  const [phase, setPhase] = useState<Phase>(open ? 'open' : 'closed');
  const [was, setWas] = useState(open);
  const closed = phase === 'closed';

  // A new `open` starts the motion in the same render; find in page opens it at once.
  if (open !== was) {
    setWas(open);

    if (open) {
      setPhase(found ? 'open' : 'starting');
    } else {
      setFound(false);
      setPhase(closed ? 'closed' : 'closing');
    }
  }

  const complete = useEffectEvent(onComplete);
  const find = useEffectEvent(onFound);

  const giveFocusBack = useEffectEvent((element: HTMLElement) => {
    if (element.contains(element.ownerDocument.activeElement)) {
      trigger()?.focus({ preventScroll: true });
    }
  });

  useLayoutEffect(() => {
    if (!panel || (phase !== 'starting' && phase !== 'closing')) {
      return undefined;
    }

    if (phase === 'closing') {
      giveFocusBack(panel);
    }

    // Its size held at what it measures now, then the next phase a frame later.
    hold(panel, name);

    const frame = requestAnimationFrame(() =>
      setPhase(phase === 'starting' ? 'opening' : 'ending'),
    );

    return () => cancelAnimationFrame(frame);
  }, [phase, panel, name]);

  useEffect(() => {
    if (!panel || (phase !== 'opening' && phase !== 'ending')) {
      return undefined;
    }

    return afterMotion(panel, () => {
      const opened = phase === 'opening';

      // Closed too: a findable panel keeps its box on the page, and would keep the height with it.
      release(panel, name);
      setPhase(opened ? 'open' : 'closed');
      complete(opened);
    });
  }, [phase, panel, name]);

  // Found by the browser, it is open at once.
  const shown = found && phase === 'open';

  useLayoutEffect(() => {
    if (panel && shown) {
      release(panel, name);
      complete(true);
    }
  }, [panel, shown, name]);

  // React writes `hidden` as a boolean, and takes it off as the panel opens: what makes a closed
  // panel findable is set over it on the element.
  useLayoutEffect(() => {
    if (!panel || !closed) {
      return undefined;
    }

    panel.setAttribute('hidden', findable ? 'until-found' : '');

    if (!findable) {
      return undefined;
    }

    let frame = 0;

    const match = (event: Event) => {
      setFound(true);
      find(event);

      // The browser shows the panel after this event. Still closed a frame later, the change was
      // canceled, or its owner kept `open` as it was: the panel hides again.
      frame = requestAnimationFrame(() => {
        setFound(false);
        panel.setAttribute('hidden', 'until-found');
      });
    };

    panel.addEventListener('beforematch', match);

    return () => {
      cancelAnimationFrame(frame);
      panel.removeEventListener('beforematch', match);
    };
  }, [panel, closed, findable]);

  return {
    setPanel,
    closed,
    attributes: {
      hidden: closed ? true : undefined,
      'data-starting-style': phase === 'starting' ? '' : undefined,
      'data-ending-style': phase === 'ending' ? '' : undefined,
    },
  };
}
