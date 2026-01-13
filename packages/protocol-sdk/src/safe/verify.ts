import { GnosisSafe__factory } from "@fountain/solidity";
import { getContractAddress } from "../addresses";
import { getProvider } from "../singletons";
import { SafeTransactionData } from "@safe-global/safe-core-sdk-types";
import { generateTypedData } from "@safe-global/protocol-kit/dist/src/utils";
import { verifyTypedData } from "ethers";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";

export const verifySafeConnectedToModule = async (
  safeAddress: Address,
  chainId: ChainId,
): Promise<boolean> => {
  for (const safeModule of ["policyManager", "automationManager"] as const) {
    const moduleAddress = getContractAddress(chainId, safeModule);
    const provider = getProvider(chainId);

    if (!provider) {
      throw new Error(`No provider for chainId ${chainId}`);
    }
    const safeContract = GnosisSafe__factory.connect(safeAddress, provider);

    if (!safeContract.isModuleEnabled(moduleAddress)) {
      return false;
    }
  }
  return true;
};

export const getSafeOwners = async (
  safeAddress: Address,
  chainId: ChainId,
): Promise<Address[]> => {
  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error(`No provider for chainId ${chainId}`);
  }
  const safeContract = GnosisSafe__factory.connect(safeAddress, provider);
  const owners = await safeContract.getOwners();
  return owners.map((owner) => Address.ofStringOrThrow(owner));
};

export const verifySafeTxSignature = ({
  safeAddress,
  safeVersion,
  chainId,
  signerAddress,
  signature,
  safeTransactionData,
}: {
  safeAddress: string;
  safeVersion: string;
  chainId: ChainId;
  signerAddress: string;
  signature: string;
  safeTransactionData: SafeTransactionData;
}) => {
  const typedData = generateTypedData({
    safeAddress,
    safeVersion,
    chainId: BigInt(chainId),
    safeTransactionData,
  });

  const signer = verifyTypedData(
    typedData.domain,
    { SafeTx: typedData.types.SafeTx },
    typedData.message,
    signature,
  );

  return signer.toLowerCase() === signerAddress.toLowerCase();
};

/**
 * Note this is a hacky way of checking if something is safe.
 * Random contracts will likely not pass this check.
 * DONT USE THIS FOR ANYTHING CRITICAL.
 */
export const verifyIsSafe = async (
  safeAddress: Address,
  chainId: ChainId,
): Promise<boolean> => {
  try {
    const safe = GnosisSafe__factory.connect(safeAddress, getProvider(chainId));
    const threshold = await safe.getThreshold();
    return Number(threshold) > 0;
  } catch (e) {
    return false;
  }
};
