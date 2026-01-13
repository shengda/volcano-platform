import { getContractAddress, MULTISEND_ADDRESS } from "..";
import { LOG } from "../logs/logger";

import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";

export const getIsBatchTransaction = ({
  chainId,
  toAddress,
}: {
  chainId: ChainId;
  toAddress: Address;
}): boolean => {
  const multisendAddresses = [MULTISEND_ADDRESS];
  try {
    // dont ask me why we have two different multisend addresses, but im just being safe in including both
    multisendAddresses.push(getContractAddress(chainId, "multisend"));
  } catch (e) {
    LOG.error(e);
  }

  return multisendAddresses.includes(toAddress);
};
