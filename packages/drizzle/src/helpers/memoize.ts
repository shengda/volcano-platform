import hash from "object-hash";

type MemoizeOptions = {
  timeoutMs: number;
};

const defaults: MemoizeOptions = {
  timeoutMs: 60_000,
};

type CacheItem<R> = {
  result: R;
  cachedAt: number;
};

export function memoize<A extends unknown[], R>(
  f: (...args: A) => R,
  overrides: Partial<MemoizeOptions> = {},
) {
  const { timeoutMs } = { ...defaults, ...overrides };
  const cache = new Map<string, CacheItem<R>>();

  return {
    f(...args: A): R {
      const key = hash({ f, args });
      if (cache.has(key)) {
        const { result, cachedAt } = cache.get(key)!;
        const cacheBustAt = cachedAt + timeoutMs;
        const cacheBusted = Date.now() > cacheBustAt;
        if (cacheBusted === false) return result;
      }

      const result = f(...args);
      const cachedAt = Date.now();
      cache.set(key, { result, cachedAt });
      return result;
    },

    reset() {
      cache.clear();
    },
  };
}
