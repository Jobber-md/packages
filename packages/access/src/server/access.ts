/** A policy's answer; only a literal `true` lets through. */
export type Answer = boolean | Promise<boolean>;

/** What a handler asks before it answers. */
export interface Access<Actor> {
  /** Anyone the route let in may. */
  anyone(): void;
  /** Refuses unless the policy says yes, of the actor alone or of the record beside them. */
  can(policy: (actor: Actor) => Answer): Promise<void>;
  can<Subject>(
    policy: (actor: Actor, record: Subject) => Answer,
    record: NoInfer<Subject>,
  ): Promise<void>;
  /** What a list is filtered by, as its policy says; refuses when it says null. */
  reach<Reached>(policy: (actor: Actor) => Promise<Reached | null>): Promise<Reached>;
}

export interface AccessOptions<Actor> {
  /**
   * Who asks, taken at each question and never by `anyone`: what they hold may be read at the first
   * one, and kept by the app. A route nobody signs in to throws the refusal here.
   */
  readonly actor: () => Actor | Promise<Actor>;
  /** Called once a check passed: `duty(request, 'access').done` of `@jobber-space/api`. */
  readonly passed?: () => void;
  /** The app's own refusal, thrown on a no. */
  readonly refusal: () => Error;
}

/** The checks of one request. `Actor` is whatever the app's policies take. */
export function createAccess<Actor>(options: AccessOptions<Actor>): Access<Actor> {
  const { actor, passed, refusal } = options;

  return {
    anyone() {
      passed?.();
    },
    async can(policy: (actor: Actor, record?: unknown) => Answer, record?: unknown) {
      // Read as unknown: a policy that lies about its type still refuses.
      const answer: unknown = await policy(await actor(), record);

      if (answer !== true) {
        throw refusal();
      }

      passed?.();
    },
    async reach(policy) {
      const reached = await policy(await actor());

      if (reached === null) {
        throw refusal();
      }

      passed?.();

      return reached;
    },
  };
}
