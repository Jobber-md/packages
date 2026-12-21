/** One of the web's objects made light: `whole` is the web's own, made at the first use. */
export interface Light {
  readonly whole: object;
}

/** Every member the light one lacks, asked of the whole one; and an instance of its class. */
export function delegate(light: Light, web: object): void {
  for (const key of Reflect.ownKeys(web)) {
    const member = Object.getOwnPropertyDescriptor(web, key)!;

    if (Object.hasOwn(light, key)) {
      continue;
    }

    if (member.get) {
      Object.defineProperty(light, key, {
        configurable: true,
        get(this: Light) {
          return Reflect.get(this.whole, key) as unknown;
        },
      });
    } else if (typeof member.value === 'function') {
      Object.defineProperty(light, key, {
        configurable: true,
        value(this: Light, ...given: unknown[]) {
          return (Reflect.get(this.whole, key) as (...given: unknown[]) => unknown).apply(
            this.whole,
            given,
          );
        },
      });
    }
  }

  Object.setPrototypeOf(light, web);
}
