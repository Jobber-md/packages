/*
 * The zone of a request, where an app has one (a company's by the host, the signed-in user's): its
 * `src/i18n/request.ts` exports the reader by this name, and `withI18n` aliases
 * `@jobber-space/i18n-next/request` to that file when it is there. Without it this module stands in,
 * and every date is in the app's `timeZone`.
 *
 *   export { getCompanyTimeZone as getRequestTimeZone } from '#/features/company/queries';
 *
 * A name and not an object of options: an export is read when it is called, so the app's reader may
 * itself import what uses `@jobber-space/i18n-next/server`.
 */
export const getRequestTimeZone: (() => Promise<string>) | undefined = undefined;
