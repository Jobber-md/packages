/**
 * One statement on the app's database: inside its transaction when one is open, on its pool
 * otherwise. The text has `$1`, `$2` … each once and in order, the values are strings and numbers,
 * and each row it gives back is one text column, `row`: any driver or ORM can carry it.
 *
 *   const query: Query = async (text, values) => (await pool.query(text, [...values])).rows;
 */
export type Query = (
  text: string,
  values: readonly (string | number)[],
) => Promise<readonly { readonly row: string }[]>;

/**
 * `query` by `clock` in place of the database's own: `now()` is how every statement of the package
 * asks for the time, and in no other sense. A function of the schema asks for itself, out of reach.
 */
export const byClock =
  (clock: () => number) =>
  (query: Query): Query =>
  (text, values) =>
    query(
      text.replaceAll('now()', () => `'${new Date(clock()).toISOString()}'::timestamptz`),
      values,
    );

/** The statement's rows, read from their JSON. */
export async function rowsOf<Row>(
  query: Query,
  text: string,
  values: readonly (string | number)[] = [],
): Promise<Row[]> {
  const rows = await query(text, values);

  return rows.map(({ row }) => JSON.parse(row) as Row);
}
