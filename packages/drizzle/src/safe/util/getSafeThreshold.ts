import { SafeCache, NO_SAFE_AT_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const getSafeThreshold = async (
  chainId: ChainId,
  safeAddress: Address,
): Promise<Readonly<number>> => {
  const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
    chainId,
    safeAddress,
  );
  if (safeInstance === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Cannot resolve Safe: No safe fount at: ${JSON.stringify({
        chainId: chainId,
        safeAddress: safeAddress,
      })}`,
    );
  }
  return safeInstance.getThreshold();
};
