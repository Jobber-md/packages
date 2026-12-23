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

/** The statement's rows, read from their JSON. */
export async function rowsOf<Row>(
  query: Query,
  text: string,
  values: readonly (string | number)[] = [],
): Promise<Row[]> {
  const rows = await query(text, values);

  return rows.map(({ row }) => JSON.parse(row) as Row);
}
