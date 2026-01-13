import { LRUCache } from "lru-cache";
import { getContractNetworks } from "./contract_networks";
import { getAdapter } from "./adapters";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";
import Safe from "@safe-global/protocol-kit";
import { ChainAddress } from "../types/ChainAddress";
import { LOG } from "../logs/logger";

/**
 * Represents that we've tried to resolve a Safe at a particular
 * ChainID/Address, but it could not be resolved.
 */
export const NO_SAFE_AT_ADDRESS: unique symbol = Symbol("NO_SAFE_AT_ADDRESS");

/**
 * Represents that the safe at the given ChainID/Address is not currently in
 * the Safe cache. If you still need to resolve this safe, consider calling
 * {@link fetchSafe}.
 */
export const CACHE_MISS: unique symbol = Symbol("CACHE_MISS");

/**
 * Resolves and caches {@link Safe} instances, keeping a small number of
 * most-recently used instances.
 */
export class SafeCache {
  static INSTANCE: SafeCache = new SafeCache();

  #safeCache = new LRUCache<ChainAddress, Safe | typeof NO_SAFE_AT_ADDRESS>({
    maxSize: 20,
    sizeCalculation(): number {
      // Each Safe entry has size 1.
      return 1;
    },
  });

  /**
   * Checks the held cache for a {@link Safe} with the given
   * {@link ChainId}/{@link Address} pair, returning it synchronously if a cache
   * hit occurs. If the {@link Safe} is not found, it is resolved via
   * {@link fetchSafe}.
   */
  async getOrFetchSafe(
    chainId: ChainId,
    safeAddress: Address,
  ): Promise<Safe | typeof NO_SAFE_AT_ADDRESS> {
    const safe = this.getCachedSafe(chainId, safeAddress);
    if (safe !== CACHE_MISS) return Promise.resolve(safe);

    return this.fetchSafe(chainId, safeAddress);
  }

  /**
   * Attempts to resolve the {@link Safe} at the given
   * {@link ChainId}/{@link Address} pair by checking the held cache of safes.
   *
   * If the {@link Safe} is not cached, returns {@link CACHE_MISS}.
   */
  getCachedSafe(
    chainId: ChainId,
    safeAddress: Address,
  ): Safe | typeof NO_SAFE_AT_ADDRESS | typeof CACHE_MISS {
    return (
      this.#safeCache.get(ChainAddress.of(chainId, safeAddress)) ?? CACHE_MISS
    );
  }

  /**
   * Fetches the {@link Safe} at the given {@link ChainId}/{@link Address} pair
   * by querying chain.
   *
   * The {@link Safe} resolved during this call is also inserted into the held
   * cache after resolution, whether or not resolution succeeded.
   */
  async fetchSafe(
    chainId: ChainId,
    safeAddress: Address,
  ): Promise<Safe | typeof NO_SAFE_AT_ADDRESS> {
    return connectToSafe(chainId, safeAddress)
      .catch((e): typeof NO_SAFE_AT_ADDRESS => {
        LOG.error("Error fetching safe", {
          error:
            e instanceof Error
              ? {
                  message: e.message,
                  stack: e.stack,
                  name: e.name,
                }
              : e,
        });
        return NO_SAFE_AT_ADDRESS;
      })
      .then((result) => {
        this.#safeCache.set(ChainAddress.of(chainId, safeAddress), result);
        return result;
      });
  }

  /** Clears all {@link Safe} entries in the held cache. */
  flush(): void {
    this.#safeCache.clear();
  }
}

async function connectToSafe(
  chainId: ChainId,
  safeAddress: Address,
): Promise<Safe> {
  const ethAdapter = getAdapter(chainId);
  if (!ethAdapter) throw new Error("Adapter does not exist for chainid");

  return Safe.create({
    ethAdapter,
    safeAddress,
    contractNetworks: getContractNetworks(),
  });
}
