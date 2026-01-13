/** Static helpers for {@link Array} and {@link ReadonlyArray}. */
export const Arrays = {
  /**
   * Returns all elements in `ts` which appear more than once.
   *
   * Equality is determined via the Same-value-zero.
   */
  getDuplicates<T>(ts: readonly T[]): ReadonlySet<T> {
    const seen = new Set<T>();
    const result = new Set<T>();

    for (const t of ts) {
      if (seen.has(t)) result.add(t);
      seen.add(t);
    }

    return result;
  },
  /** Narrows `ts` to an array with at least one element. */
  isNonEmpty<T>(ts: readonly T[]): ts is [T, ...T[]] {
    return ts.length > 0;
  },
  assertNonEmpty<T>(ts: readonly T[]): asserts ts is [T, ...T[]] {
    if (Arrays.isNonEmpty(ts)) return;

    throw new Error("Expected array to be non-empty!");
  },
  /** Given a non-empty array, returns the last element. */
  last<T>(ts: readonly [T, ...T[]]): T {
    return ts[ts.length - 1]!;
  },
  /** Given a non-empty array, returns the first element. */
  head<T>(ts: readonly T[]): T {
    if (Arrays.isNonEmpty(ts)) return ts[0];
    throw new Error("Array.head called on non-empty array");
  },
  /** Generates an array with values `[0..(limit - 1)]`. */
  iota(limit: number): readonly number[] {
    return Array.from({ length: limit }, (_, i) => i);
  },
  /**
   * Given a non-empty array of values, returns one of its elements, chosen
   * pseudo-randomly.
   */
  randomElement<T>(ts: readonly [T, ...T[]]): T {
    return ts[Math.floor(Math.random() * ts.length)]!;
  },
  /**
   * Given a list, groups each value in the list according to the return value
   * of `fn`, which returns the key that should index the value.
   */
  groupBy<F extends string, T>(
    ts: readonly T[],
    fn: (_: T) => F,
  ): ReadonlyMap<F, readonly T[]> {
    const result = new Map<F, T[]>();

    for (const t of ts) {
      const f = fn(t);
      const resultTs = result.get(f);

      if (resultTs === undefined) {
        result.set(f, [t]);
      } else {
        resultTs.push(t);
      }
    }

    return result;
  },
  /**
   * Given a list, groups each value in the list according to the return value
   * of `fn`, which returns the key that should index the value.
   */
  getUniqueValues<T>(array: T[]): T[] {
    return Array.from(new Set(array));
  },
} as const;

export type Filter<
  In extends readonly unknown[],
  Predicate extends object,
  Out extends unknown[] = [],
> = In extends readonly [infer First, ...infer Rest]
  ? First extends Predicate
    ? Filter<Rest, Predicate, [...Out, First]>
    : Filter<Rest, Predicate, Out>
  : In extends readonly []
    ? Out
    : never;
