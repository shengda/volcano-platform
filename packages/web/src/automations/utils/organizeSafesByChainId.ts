import { ChainIdAndSafeAddresses } from "../types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

type MinimalSafe = {
  chainId: ChainId;
  safeAddress: Address;
};

export const organizeSafesByChainId = (safes: MinimalSafe[] | undefined) => {
  return safes?.reduce((acc, safe) => {
    // Find the existing object for the current chainId
    let chainIdObj = acc.find((item) => item.chainId === safe.chainId);

    if (!chainIdObj) {
      // If not found, create a new object and add it to the accumulator
      chainIdObj = { chainId: safe.chainId, safeAddresses: [] };
      acc.push(chainIdObj);
    }

    // Add the safe address to the safeAddresses array
    chainIdObj.safeAddresses.push(Address.ofStringOrThrow(safe.safeAddress));

    return acc;
  }, [] as ChainIdAndSafeAddresses[]);
};
