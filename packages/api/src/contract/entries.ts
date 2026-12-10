import type {
  Answer,
  Answers,
  ApiContracts,
  ContractsInit,
  Contract,
  DeclaredAnswer,
  Entry,
  HttpMethod,
} from './contract.js';
import { isSchema } from './schema.js';

/*
 * The contracts as the server and a checking client read them: each operation's entry, by its
 * address, with its answers read once; a contract that can't be read throws as it is written.
 */

export function join<C extends readonly Contract[], Common extends Answers>(
  contracts: C,
  init: ContractsInit<Common>,
): ApiContracts<C, Common> {
  const common = (init.common ?? {}) as Common;
  const operations: Record<string, Entry> = {};

  for (const [status, answer] of Object.entries(common)) {
    if (readAnswer(answer).kind !== 'refusal' || isSuccess(Number(status))) {
      throw new TypeError(`The common ${status} isn't an error's code`);
    }
  }

  for (const contract of contracts) {
    for (const entry of index(contract, common, operations)) {
      operations[entry.address] = entry;
    }
  }

  return {
    contracts,
    common,
    operations: operations as ApiContracts<C, Common>['operations'],
  };
}

export function index(
  contract: Contract,
  common: Answers = {},
  taken: Readonly<Record<string, Entry>> = {},
): Entry[] {
  const entries: Entry[] = [];
  const seen = new Set<string>();

  for (const operation of contract) {
    const address = `${operation.method} ${operation.path}`;

    if (!operation.path.startsWith('/')) {
      throw new TypeError(`${address}: the path isn't absolute`);
    }

    if (seen.has(address) || taken[address]) {
      throw new TypeError(`${address} is in the contracts twice`);
    }

    seen.add(address);

    const answers: Record<number, DeclaredAnswer> = {};

    // The common codes are checked as the contracts are joined: each is an error's.
    for (const [status, answer] of Object.entries(common)) {
      answers[Number(status)] = readAnswer(answer);
    }

    for (const [status, answer] of Object.entries(operation.response)) {
      const declared = readAnswer(answer);

      if (isSuccess(Number(status)) === (declared.kind === 'refusal')) {
        throw new TypeError(
          isSuccess(Number(status))
            ? `${address}: ${status} is a success, so it answers a body, not codes`
            : `${address}: ${status} is an error, so it answers its codes, not a body`,
        );
      }

      const shared = answers[Number(status)];

      // The operation's codes add to the common ones of the status.
      answers[Number(status)] =
        shared?.kind === 'refusal' && declared.kind === 'refusal'
          ? { kind: 'refusal', codes: [...new Set([...shared.codes, ...declared.codes])] }
          : declared;
    }

    entries.push({
      address,
      method: operation.method,
      path: operation.path,
      ...(operation.params && { params: operation.params }),
      ...(operation.query && { query: operation.query }),
      ...(operation.headers && { headers: operation.headers }),
      ...(operation.body && { body: operation.body }),
      answers,
    });
  }

  return entries;
}

const isSuccess = (status: number) => status >= 200 && status < 300;

function readAnswer(answer: Answer): DeclaredAnswer {
  if (answer === null) {
    return { kind: 'none' };
  }

  if (typeof answer === 'string') {
    return { kind: 'refusal', codes: [answer] };
  }

  // A schema first: valibot's have a `kind` of their own.
  if (isSchema(answer)) {
    return { kind: 'schema', schema: answer };
  }

  if (!('kind' in answer)) {
    return { kind: 'refusal', codes: answer };
  }

  return answer.kind === 'stream'
    ? { kind: 'stream', events: answer.events }
    : { kind: answer.kind };
}

/** The codes an operation declares for a status: none when it declares a body or nothing. */
export function codesAt(entry: Entry, status: number): readonly string[] {
  const declared = entry.answers[status];

  return declared?.kind === 'refusal' ? declared.codes : [];
}

/** The operation at a method and path, for a client that checks; a programming error if none. */
export function entryAt(api: ApiContracts, method: HttpMethod, path: string): Entry {
  const entry = api.operations[`${method} ${path}`];

  if (!entry) {
    throw new TypeError(`${method} ${path} isn't an operation of the contracts`);
  }

  return entry;
}
