import type { StandardSchemaV1 } from '@standard-schema/spec';

/*
 * Standard Schema (https://standardschema.dev): zod, valibot, arktype and the rest give a schema
 * the same `~standard` side, so a contract takes any of them, and nothing here imports one.
 */

/** A schema of any library that implements Standard Schema. */
export type Schema = StandardSchemaV1;

/** What a schema takes: what the client sends. */
export type InputOf<S> = S extends StandardSchemaV1 ? StandardSchemaV1.InferInput<S> : never;

/** What a schema gives once it passes: what the handler gets. */
export type OutputOf<S> = S extends StandardSchemaV1 ? StandardSchemaV1.InferOutput<S> : never;

/**
 * One problem a schema found, as plain data: it crosses a Server Action, JSON or a log as it is.
 * `path` is where in the value it is, `['items', 0, 'name']`; empty for the value itself. The
 * rest is what the schema's library says of it (zod's `code`, `minimum`, `maximum`, a
 * refinement's `params`), for a text built from them; never the `input`, which may be a
 * password.
 */
export interface Issue {
  readonly message: string;
  readonly path: readonly (string | number)[];
  readonly [detail: string]: unknown;
}

export type Checked<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly issues: readonly Issue[] };

export function isSchema(value: unknown): value is Schema {
  return typeof value === 'object' && value !== null && '~standard' in value;
}

/** Runs a schema on a value; a schema that validates asynchronously is awaited. */
export async function check<S extends Schema>(
  schema: S,
  value: unknown,
): Promise<Checked<OutputOf<S>>> {
  const result = await schema['~standard'].validate(value);

  if (result.issues) {
    return { ok: false, issues: result.issues.map(plainIssue) };
  }

  return { ok: true, value: result.value as OutputOf<S> };
}

/**
 * The schemas of some of a value's fields, each checked on its own: the outputs over the value,
 * or every field's issues, each `path` beginning with the field's name.
 */
export async function checkFields(
  schemas: { readonly [name: string]: Schema },
  value: Readonly<Record<string, unknown>>,
): Promise<Checked<Record<string, unknown>>> {
  const output: Record<string, unknown> = { ...value };
  const issues: Issue[] = [];

  for (const [name, schema] of Object.entries(schemas)) {
    const checked = await check(schema, value[name]);

    if (checked.ok) {
      output[name] = checked.value;
    } else {
      issues.push(...checked.issues.map((issue) => ({ ...issue, path: [name, ...issue.path] })));
    }
  }

  return issues.length > 0 ? { ok: false, issues } : { ok: true, value: output };
}

/** What an issue says, as plain data: no `input`, nothing JSON can't carry. */
function plainIssue(issue: StandardSchemaV1.Issue): Issue {
  const path = (issue.path ?? []).map((segment) => {
    const key = typeof segment === 'object' ? segment.key : segment;

    // A symbol can't cross JSON; its description names it well enough.
    return typeof key === 'symbol' ? String(key) : key;
  });
  const details: Record<string, unknown> = {};

  for (const [name, value] of Object.entries(issue)) {
    if (name === 'message' || name === 'path' || name === 'input') {
      continue;
    }

    if (typeof value === 'bigint') {
      details[name] = String(value);
    } else if (value !== undefined && typeof value !== 'function' && typeof value !== 'symbol') {
      details[name] = value;
    }
  }

  return { ...details, message: issue.message, path };
}
