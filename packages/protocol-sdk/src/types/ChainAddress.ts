import { Branded, brand } from "@fountain/common/src/Brand";
import { Address } from "./Address";
import { ChainId } from "./ChainId";

export type ChainAddress = Branded<
  typeof CHAIN_ADDRESS_BRAND,
  `${ChainId}:${Address}`
>;
const CHAIN_ADDRESS_BRAND: unique symbol = Symbol("ChainAddress");

export const ChainAddress = {
  of(chainId: ChainId, address: Address): ChainAddress {
    return brand(CHAIN_ADDRESS_BRAND, `${chainId}:${address}` as ChainAddress);
  },
  destructure(chainAddress: ChainAddress): {
    chainId: ChainId;
    address: Address;
  } {
    const [chainId, address] = chainAddress.split(":");
    if (chainId === undefined || address === undefined) {
      throw new Error(`Invalid ChainAddress: ${chainAddress}`);
    }
    const chainIdParsed = ChainId.ofIntOrThrow(BigInt(chainId));
    const addressParsed = Address.ofStringOrThrow(address);
    return { chainId: chainIdParsed, address: addressParsed };
  },
} as const;
