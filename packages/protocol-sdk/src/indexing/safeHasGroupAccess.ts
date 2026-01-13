import { getProvider } from "../singletons";
import { getContractAddress } from "..";
import { PolicyManager, PolicyManager__factory } from "@fountain/solidity";
import { SuggestsPolicyManagerAddress } from "../options";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";

export const safeHasGroupAccess = async (
  groupId: string,
  safeAddress: Address,
  chainId: ChainId,
  options?: SuggestsPolicyManagerAddress,
): Promise<boolean> => {
  const moduleAddress =
    options?.policyManagerAddress ??
    getContractAddress(chainId, "policyManager");
  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }

  const policyManagerContract: PolicyManager = PolicyManager__factory.connect(
    moduleAddress,
    provider,
  );
  if (!policyManagerContract) {
    throw new Error("PolicyManager contract not found");
  }

  const hasAccess = await policyManagerContract.safeGroupAccess(
    groupId,
    safeAddress,
  );

  return hasAccess === 1n;
};
