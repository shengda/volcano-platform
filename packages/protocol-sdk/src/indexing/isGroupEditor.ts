import { getProvider } from "../singletons";
import { getContractAddress } from "..";
import { PolicyManager, PolicyManager__factory } from "@fountain/solidity";
import { SuggestsPolicyManagerAddress } from "../options";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";

export const isGroupEditor = async (
  groupId: string,
  editor: Address,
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

  // read contract editors mapping to check if given editor of groupid is valid
  const policyManagerContract: PolicyManager = PolicyManager__factory.connect(
    moduleAddress,
    provider,
  );
  if (!policyManagerContract) {
    throw new Error("PolicyManager contract not found");
  }

  const groupEditor = await policyManagerContract.editors(groupId);

  return groupEditor.toLowerCase() === editor.toLowerCase();
};
