import { SafeCache, NO_SAFE_AT_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const getSafeOwners = async (
  chainId: ChainId,
  safeAddress: Address,
): Promise<ReadonlyArray<Address>> => {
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
  const owners = await safeInstance.getOwners();
  return owners.map((x) => Address.ofStringOrThrow(x));
};
