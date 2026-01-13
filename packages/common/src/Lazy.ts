/** A value which is evaluated lazily, but is cached once evaluated. */
export type Lazy<T> = () => Promise<T>;

const NOT_YET_EVALUATED: unique symbol = Symbol("NOT_YET_EVALUATED");

/** Static utilities for {@link Lazy}. */
export const Lazy = {
  /** Given a function to produce a value, promotes it to a {@link Lazy}. */
  ofProvider<T>(p: () => T | Promise<T>): Lazy<T> {
    let value: T | typeof NOT_YET_EVALUATED | Promise<T> = NOT_YET_EVALUATED;

    return async () => {
      if (value === NOT_YET_EVALUATED) {
        value = (async () => {
          const result = await p();
          value = result;
          return result;
        })();
      }
      return value;
    };
  },
} as const;
