/**
 * @fileoverview Utilities for comparing things, which are less error-prone
 * than the JS standard library.
 */

/** Primitive types which may be compared via `===`, `>`, and `<`. */
export type Comparable = bigint | number | string;

/**
 * Default comparison function, which returns a `number` in the format expected
 * by the JS standard library.
 */
export function defaultCompare<T extends Comparable>(t1: T, t2: T): number {
  if (t1 < t2) return -1;
  if (t1 > t2) return 1;
  return 0;
}

/** Defines a strategy for comparing `T`s with each other. */
export type Comparator<T> = {
  /** Call interface -- compatible with standard-library comparators. */
  (t1: T, t2: T): number;

  /**
   * Composes this Comparator with another Comparator `c`.
   *
   * If two values are equal based on the rules of this Comparator, the returned
   * Comparator will use `c` to break ties.
   */
  andThen(c: Comparator<T>): Comparator<T>;
};

/** Static utilities for {@link Comparator}s. */
export const Comparator = {
  /**
   * Constructs a new {@link Comparator} with the given standard-library
   * comparison function.
   */
  ofComparisonFunction<T>(fn: (t1: T, t2: T) => number): Comparator<T> {
    const clonedFn = (t1: T, t2: T): number => fn(t1, t2);

    clonedFn.andThen = (c: Comparator<T>): Comparator<T> =>
      Comparator.ofComparisonFunction((t1: T, t2: T): number => {
        const result = fn(t1, t2);
        if (result !== 0) return result;

        return c(t1, t2);
      });

    return clonedFn;
  },
  /**
   * Constructs a {@link Comparator} which compares `T` values based on a
   * function which computes a {@link Comparable} property of `T`.
   *
   * ```typescript
   * // returns ['a', 'foo', 'bar', 'banana']
   * ['foo', 'bar', 'a', 'banana'].toSorted(comparing(x => x.length));
   * ```
   */
  comparing,
  /**
   * Constructs a {@link Comparator} which compares `A` values based on a
   * function which computes a `B` value, and a way to compare `B` values.
   */
  comparingWith,
} as const;

/**
 * Constructs a {@link Comparator} which compares `T` values based on a
 * function which computes a {@link Comparable} property of `T`.
 *
 * ```typescript
 * // returns ['a', 'foo', 'bar', 'banana']
 * ['foo', 'bar', 'a', 'banana'].toSorted(comparing(x => x.length));
 * ```
 */
export function comparing<T>(fn: (x: T) => Comparable): Comparator<T> {
  return Comparator.ofComparisonFunction((t1: T, t2: T) =>
    defaultCompare(fn(t1), fn(t2)),
  );
}

/**
 * Constructs a {@link Comparator} which compares `A` values based on a
 * function which computes a `B` value, and a way to compare `B` values.
 */
export function comparingWith<A, B>(
  fn: (a: A) => B,
  c: Comparator<B>,
): Comparator<A> {
  return Comparator.ofComparisonFunction((a1: A, a2: A): number => {
    return c(fn(a1), fn(a2));
  });
}
