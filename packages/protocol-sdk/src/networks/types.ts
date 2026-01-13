import { SUPPORTED_VIEM_NETWORKS } from "./viem-networks";
import { ChainId } from "../types/ChainId";
import { TokenList } from "../assets/types";
import { Address } from "../types/Address";
import { ContractType } from "..";

export type Network = Readonly<{
  chainId: ChainId;
  name: string;
  endpointUrl: string;
  explorerUrl: string;
  logoUrl: string;
  nativeToken: string; // Symbol of native token. It should appear in token list.
  // TODO: Should we make token symbol strong typed?
  tokens: TokenList;
  deployments: Partial<{ [key in ContractType]: Address }>;
  isSupported: boolean;
  rpcUrl?: string;
  viemNetwork?: (typeof SUPPORTED_VIEM_NETWORKS)[keyof typeof SUPPORTED_VIEM_NETWORKS];
}>;
