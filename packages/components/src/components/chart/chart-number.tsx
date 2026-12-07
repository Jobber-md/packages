'use client';

import { useLocale } from '#/components/locale/locale.js';

/*
 * A number of a chart drawn from data, written in its `locale`, else the nearest
 * LocaleProvider's, else the page's: the one client leaf of the frame, which stays a server
 * component. A chart given its own `format` writes its numbers on the server instead.
 */
export function ChartNumber({ value, locale }: { value: number; locale?: string | undefined }) {
  return new Intl.NumberFormat(useLocale(locale)).format(value);
}
