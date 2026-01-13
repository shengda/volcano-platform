import { boolFilter } from "@fountain/common/src/Undefined";
import { getProviderOrThrow } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { IStableSwap__factory } from "@fountain/solidity";

export const getCurvePoolTokens = async ({
  poolAddresses,
  chainId,
}: {
  poolAddresses: Address[];
  chainId: ChainId;
}) => {
  const acceptableTokens = new Set<Address>();
  for (const poolAddress of poolAddresses.filter(boolFilter)) {
    try {
      const istableswap = IStableSwap__factory.connect(
        poolAddress!,
        getProviderOrThrow(chainId),
      );
      const numCoins = Number(await istableswap.N_COINS());

      for (let i = 0; i < numCoins; i++) {
        const token = await istableswap.coins(i);
        acceptableTokens.add(Address.ofStringOrThrow(token));
      }
    } catch (e) {
      console.error("Error getting curve pool tokens", e);
    }
  }
  return Array.from(acceptableTokens);
};
