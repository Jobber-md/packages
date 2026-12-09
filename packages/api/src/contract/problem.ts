import type { StandardSchemaV1 } from '@standard-schema/spec';

import type { Problem } from './contract.js';
import type { Issue } from './schema.js';

/*
 * A refusal as both sides read it: RFC 9457's problem, its media type, a schema that checks one
 * without a library, and the texts of the fields a schema refused.
 */

/** The media type of a problem (RFC 9457): every refusal of this API is one. */
export const PROBLEM_MEDIA_TYPE = 'application/problem+json';

/**
 * A problem of this API out of parsed JSON: an object with a code. The RFC lets a server leave
 * the detail out, so a problem without one is still a refusal: its detail is its title, or else
 * its code, so a page that shows `error.detail` shows something. `undefined`: not a problem.
 */
export function readProblem(data: unknown): Problem | undefined {
  return problemIssues(data).length === 0 ? withDetail(data as Problem) : undefined;
}

function withDetail(problem: Problem): Problem {
  if (typeof problem.detail === 'string') {
    return problem;
  }

  return {
    ...problem,
    detail:
      typeof problem.title === 'string' && problem.title !== '' ? problem.title : problem.code,
  };
}

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** What keeps a value from being a problem of this API, member by member. */
function problemIssues(data: unknown): StandardSchemaV1.Issue[] {
  if (!isObject(data)) {
    return [{ message: 'A problem is an object' }];
  }

  const issues: StandardSchemaV1.Issue[] = [];
  const expect = (member: string, ok: boolean, what: string) => {
    if (!ok) {
      issues.push({ message: `${member} is ${what}`, path: [member] });
    }
  };
  const optional = (member: string, type: 'string' | 'number') =>
    expect(member, data[member] === undefined || typeof data[member] === type, `a ${type}`);

  const { code, fields, details } = data as {
    readonly code?: unknown;
    readonly fields?: unknown;
    readonly details?: unknown;
  };

  expect('code', typeof code === 'string', 'a string');
  optional('detail', 'string');
  optional('type', 'string');
  optional('title', 'string');
  optional('status', 'number');
  optional('instance', 'string');
  expect(
    'fields',
    fields === undefined ||
      (isObject(fields) &&
        Object.values(fields).every(
          (texts) => Array.isArray(texts) && texts.every((text) => typeof text === 'string'),
        )),
    'texts by path',
  );
  expect(
    'details',
    details === undefined || (Array.isArray(details) && details.every(isObject)),
    'a list of objects',
  );

  return issues;
}

/**
 * A problem of this API as a Standard Schema, for code that reads one outside a client of this
 * package: a proxy's route, a test. What passes is a `Problem`, its detail filled as a client
 * fills it.
 */
export const ProblemSchema: StandardSchemaV1<unknown, Problem> = {
  '~standard': {
    version: 1,
    vendor: '@jobber-space/api',
    validate(value) {
      const issues = problemIssues(value);

      return issues.length > 0 ? { issues } : { value: withDetail(value as Problem) };
    },
  },
};

/** The text of a key in the caller's language, with values for it. */
export type Translate = (
  key: string,
  values?: Readonly<Record<string, unknown>>,
) => string | Promise<string>;

/**
 * The texts of what a schema refused, by dotted path: `{ 'names.ro': ['…'] }`, a problem's
 * `fields`. Each issue's message is a key its `translate` gives the text of, with the issue as
 * its values; without one the message is its own text. The server builds a 400's fields with
 * it, and code that checks before the API does (a Server Action) builds the same.
 */
export async function fieldsOf(
  issues: readonly Issue[],
  translate?: Translate,
): Promise<Record<string, string[]>> {
  // A map, as a field may be named as an object's own key is (`constructor`, `__proto__`).
  const fields = new Map<string, string[]>();

  for (const issue of issues) {
    const text = translate ? await translate(issue.message, issue) : issue.message;
    const key = issue.path.join('.');
    const texts = fields.get(key);

    if (texts) {
      texts.push(text);
    } else {
      fields.set(key, [text]);
    }
  }

  return Object.fromEntries(fields);
}
