/* What a control takes from the page around it, beyond its props: its form's reset, its fieldset. */
import type { useFieldControl } from '@ui-sdk/react/field';
import { useLayoutEffect, useState } from 'react';

/** Runs `onReset` once the form of the control, or of the group, has put its own defaults back. */
export function useFormReset(
  find: () => HTMLElement | null,
  form: string | undefined,
  onReset: () => void,
) {
  useLayoutEffect(() => {
    const element = find();

    if (!element) {
      return undefined;
    }

    const { ownerDocument } = element;

    const listen = (event: Event) => {
      const owner =
        form === undefined ? element.closest('form') : ownerDocument.getElementById(form);

      if (event.target !== owner) {
        return;
      }

      // The event comes before the reset, and may still be prevented.
      setTimeout(() => {
        if (!event.defaultPrevented && element.isConnected) {
          onReset();
        }
      });
    };

    ownerDocument.addEventListener('reset', listen, true);

    return () => ownerDocument.removeEventListener('reset', listen, true);
  }, [find, form, onReset]);
}

/** The fieldsets around an element that disable it when they are: not those whose legend it is in. */
function fieldsetsOf(element: HTMLElement) {
  const sets: HTMLFieldSetElement[] = [];

  for (let node = element.parentElement; node; node = node.parentElement) {
    if (
      node instanceof HTMLFieldSetElement &&
      !node.querySelector(':scope > legend')?.contains(element)
    ) {
      sets.push(node);
    }
  }

  return sets;
}

/**
 * Whether a fieldset around the element disables it. The browser does the disabling; this is for
 * `data-disabled`, which the app's CSS goes by, and for a group, which is no control of its own.
 */
export function useFieldsetDisabled(find: () => HTMLElement | null) {
  const [disabled, setDisabled] = useState(false);

  useLayoutEffect(() => {
    const element = find();
    const sets = element ? fieldsetsOf(element) : [];

    if (sets.length === 0) {
      return undefined;
    }

    const read = () => setDisabled(sets.some((set) => set.disabled));
    const observer = new MutationObserver(read);

    read();

    for (const set of sets) {
      observer.observe(set, { attributeFilter: ['disabled'] });
    }

    return () => observer.disconnect();
  }, [find]);

  return disabled;
}

/**
 * Names a group by the legend of the fieldset around it, unless it has a name of its own. On the
 * element itself: the legend may take its id only here, and a name is nothing to render again for.
 */
export function useLegendName(find: () => HTMLElement | null, id: string) {
  useLayoutEffect(() => {
    const group = find();
    const legend = group
      ?.closest('fieldset')
      ?.querySelector<HTMLElement>(':scope > legend, [data-slot="field-legend"]');

    if (group && legend && !group.ariaLabel && !group.hasAttribute('aria-labelledby')) {
      legend.id ||= `${id}-legend`;
      group.setAttribute('aria-labelledby', legend.id);
    }
  });
}

/**
 * The id a Field gives its control: the same for a group and for what is in it while the Field around
 * them is one, by which a checkbox or a radio tells the group's Field from its own (a ChoiceCard).
 */
export function fieldControlOf(field: ReturnType<typeof useFieldControl>) {
  return (field?.props({}) as { id?: string } | undefined)?.id;
}
