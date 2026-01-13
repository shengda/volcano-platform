/* Given a type `X` and a type `Y`, evaluates to true if X is equal to Y, otherwise it evaluates to false */
export type Equals<X, Y> = (<T>() => T extends X ? 1 : 2) extends <
  T,
>() => T extends Y ? 1 : 2
  ? true
  : false;

/**
 * Given a type `T`, asserts that `T` is `never`.
 *
 * T must be a union type.
 *
 * Example usage for overlapping types. This will throw a type error:
 *
 * ```ts
 * type _assertion_  = ErrorIfOverlapping<('foo' | 'bar') & 'bar'>
 * ```
 *
 * Example usage for non-overlapping types. This will not throw a type error:
 *
 * ```ts
 * type _assertion_  = ErrorIfOverlapping<('foo' | 'bar') & 'faz'>
 * ```
 */
export type ErrorIfOverlapping<T extends never> = T;

/* Given a type `A`, asserts that `A` is `true`.*/
export type AssertTrue<A extends true> = A;

/* Given a type `A`, asserts that `A` is `false`.*/
export type AssertFalse<A extends false> = A;
