import { agentTools, createAgent } from '@ui-sdk/react/agent';

type Agent = ReturnType<typeof createAgent>;
type ActInput = Parameters<Agent['act']>[0];
type ActOptions = Parameters<Agent['act']>[1];
type ActResult = Awaited<ReturnType<Agent['act']>>;

/** What `window.__uiAgent` holds in `next dev`: ui-sdk's bridge for our own agents. */
export type DevAgent = {
  /** The page's ui-sdk components, their state and actions. */
  snapshot: Agent['snapshot'];
  /** Runs steps in order through the components' APIs; `{ signal }` stops it early. */
  act: (input: ActInput, options?: ActOptions) => Promise<ActResult>;
  /** Finds components and list items without listing the page. */
  query: Agent['query'];
  /** Every change, a person's or an agent's, until the returned function runs. */
  subscribe: Agent['subscribe'];
  /** The three tools' names, descriptions and JSON Schemas, for a model's tool list. */
  tools: typeof agentTools;
  /**
   * Whether the next act() call may run a step on a `data-agent-confirm` mark. That call
   * takes it and sets it back to false, whatever it runs; false on every page load too.
   */
  allowConfirmed: boolean;
};

declare global {
  interface Window {
    __uiAgent?: DevAgent;
  }
}

/** The start of ui-sdk's error when `allow` refuses a step on a mark: no person was asked here. */
const saidNo = (confirm: string) => `The person said no to "${confirm}".`;

/** What ui-sdk reads from an empty mark (AlertDialogAction's): nothing to quote back. */
const unnamedMark = 'This needs a person.';

/*
 * ui-sdk's agent bridge (`createAgent`) for our own QA and development agents, in `next dev`
 * only. Each app's src/lib/dev-agent.ts calls it, and
 * next.config.ts injects that file only in the dev server's phase, so a production build has
 * none of it: a visitor's browser agent could otherwise act for them, and read the page's
 * data through it. No WebMCP (`registerTools`): the tools go to no browser agent.
 *
 *   await __uiAgent.act({ steps: [{ ref: 'Email', action: 'setValue', args: ['a@b.md'] }] })
 *
 * A step on a `data-agent-confirm` mark is refused with "Needs a person" unless
 * `__uiAgent.allowConfirmed` was set just before that act() call: a QA script doesn't delete
 * or send by accident, and a flag set for one step doesn't outlive it on a client navigation.
 */
export function installDevAgent(): void {
  if (typeof window === 'undefined' || window.__uiAgent) {
    return;
  }

  const settings = { allowConfirmed: false };

  // Whether the act() call that's running may pass a mark: allowConfirmed as it was at the call.
  let confirmedAllowed = false;

  // The mark `allow` refused in the act() call that's running, for its error.
  let refused: string | undefined;

  // act() and query() one after another, so the two above belong to the call that's running.
  let queue: Promise<unknown> = Promise.resolve();

  const inOrder = <T>(run: () => Promise<T>): Promise<T> => {
    const next = queue.then(run);

    queue = next.catch(() => undefined);

    return next;
  };

  const agent = createAgent({
    allow: (step) => {
      if (!step.confirm || confirmedAllowed) {
        return true;
      }

      refused = step.confirm;

      return false;
    },
  });

  const act = (input: ActInput, options?: ActOptions): Promise<ActResult> => {
    const permitted = settings.allowConfirmed;

    settings.allowConfirmed = false;

    return inOrder(async () => {
      confirmedAllowed = permitted;
      refused = undefined;

      try {
        const result = await agent.act(input, options);
        // `allow` sets it while act() runs; TypeScript still sees the `undefined` assigned above,
        // and would take `confirm` for `never` below.
        const confirm = refused as string | undefined;

        if (!result.error || confirm === undefined) {
          return result;
        }

        // ui-sdk's sentence is replaced, the rest of its message kept: which steps stay done
        // and which to send again.
        const { message } = result.error;
        const rest = message.startsWith(saidNo(confirm))
          ? message.slice(saidNo(confirm).length)
          : '';

        return {
          ...result,
          error: {
            ...result.error,
            message: `Needs a person${confirm === unnamedMark ? '' : `: "${confirm}"`}. Leave it to them, or set __uiAgent.allowConfirmed = true just before the act() call that runs exactly this step.${rest}`,
          },
        };
      } finally {
        confirmedAllowed = false;
      }
    });
  };

  window.__uiAgent = {
    snapshot: agent.snapshot,
    act,
    query: (input) => inOrder(() => agent.query(input)),
    subscribe: agent.subscribe,
    tools: agentTools,
    get allowConfirmed() {
      return settings.allowConfirmed;
    },
    set allowConfirmed(value: boolean) {
      settings.allowConfirmed = value === true;
    },
  };
}
