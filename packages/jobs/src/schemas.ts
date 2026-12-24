import type { StandardSchemaV1 } from '@standard-schema/spec';

/*
 * What the jobs of each name are given, said once by the app as a schema of any library that has the
 * Standard Schema side (zod, valibot, arktype). `add` is checked by it as it is called, and a handler
 * is given what it makes of the data.
 */

export type JobSchemas = Readonly<Record<string, StandardSchemaV1>>;

/** Any name where the app gave no schemas. */
export type JobName<Schemas extends JobSchemas> = keyof Schemas & string;

/** What `add` takes. */
export type JobInput<Schemas extends JobSchemas, Name extends string> = string extends keyof Schemas
  ? unknown
  : Name extends keyof Schemas
    ? StandardSchemaV1.InferInput<Schemas[Name]>
    : never;

/** What a handler is given. */
export type JobOutput<
  Schemas extends JobSchemas,
  Name extends string,
> = string extends keyof Schemas
  ? unknown
  : Name extends keyof Schemas
    ? StandardSchemaV1.InferOutput<Schemas[Name]>
    : never;

/** What the schema makes of the data. Throws a `TypeError` that says where it doesn't fit, never the data. */
export async function parseData(
  schema: StandardSchemaV1,
  name: string,
  data: unknown,
): Promise<unknown> {
  const result = await schema['~standard'].validate(data);

  if (result.issues) {
    const found = result.issues.map(({ path = [], message }) => {
      const at = path.map((part) => String(typeof part === 'object' ? part.key : part)).join('.');

      return at === '' ? message : `${at}: ${message}`;
    });

    throw new TypeError(
      `The data of the job ${name} is not what its schema says: ${found.join('; ')}`,
    );
  }

  return result.value;
}
