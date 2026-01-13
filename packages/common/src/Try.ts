export const Try = {
  /**
   * Given a function `tProvider which either produces a `T` or throws, attempts
   * to run `tProvideder`. If `tProvider` throws, `tDefault` is returned.
   */
  or<T>(tProvider: () => T, tDefault: T): T {
    try {
      return tProvider();
    } catch {
      return tDefault;
    }
  },
  /**
   * Given a function `tProvider which either produces a `T` or throws, attempts
   * to run `tProvideder`. If `tProvider` throws, `undefined` is returned.
   */
  orUndefined<T>(tProvider: () => T): T | undefined {
    return Try.or(tProvider, undefined);
  },
} as const;
