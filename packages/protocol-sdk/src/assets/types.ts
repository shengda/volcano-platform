import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";

export type Version = Readonly<{
  major: number;
  minor: number;
  patch: number;
}>;

export type TokenInfo = Readonly<{
  chainId: ChainId;
  address: Address;
  name: string;
  decimals: number;
  symbol: string;
  logoURI: string;
}>;

// used mainly in the frontend TODO build tokenInfo on top of this
export type TokenBasicInfo = {
  address: `0x${string}`;
  name: string;
  symbol: string;
  decimals: number;
  logoURI?: string;
};

export type TokenList = Readonly<{
  name: string;
  timestamp: string;
  version: Version;
  tokens: readonly TokenInfo[];
  keywords: readonly string[];
}>;
