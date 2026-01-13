import { Signer, ethers } from "ethers";
import { EthersAdapter } from "@safe-global/protocol-kit";

import { SingletonStore } from "./types";
import { getProvider } from "./providers";
import { ChainId } from "../types/ChainId";

const adapters: SingletonStore<EthersAdapter> = {};

export function getAdapter(chainId: ChainId) {
  if (!adapters[chainId.toString()]) {
    setAdapter(chainId);
  }
  return adapters[chainId.toString()];
}

export function setAdapter(chainId: ChainId, signer?: Signer) {
  adapters[chainId.toString()] = createEthersAdapter(chainId, signer);
}

export const createEthersAdapter = (
  chainId: ChainId,
  signer?: Signer,
): EthersAdapter => {
  const provider = getProvider(chainId);

  if (!provider) {
    throw new Error("Provider does not exist for chainid");
  }

  return new EthersAdapter({
    ethers,
    signerOrProvider: signer ? signer : provider,
  });
};
