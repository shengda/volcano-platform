/** Static helpers for {@link Set} and {@link ReadonlySet}. */
export const Sets = {
  /**
   * Returns `true` if `t1` and `t2` contain the same elements
   * (using SameValueZero for equality), otherwise returns `false`.
   */
  equal<T>(t1: ReadonlySet<T>, t2: ReadonlySet<T>): boolean {
    if (t1.size !== t2.size) return false;

    for (const t of t1) {
      if (!t2.has(t)) return false;
    }

    return true;
  },
} as const;
