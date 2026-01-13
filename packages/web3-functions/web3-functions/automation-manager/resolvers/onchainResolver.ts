import { ethers, JsonRpcProvider, Provider } from "ethers";

import { StaticJsonRpcProvider } from "@ethersproject/providers";

const RESOLVER_VALIDATE_ABI = [
  "function validate(bytes calldata triggerArgs) external view returns (bool)",
];

export const validateOnchainResolver = async (
  rawResolverArgs: string, // ABI encoded as bytes (will be done in the frontend) <--
  resolverAddress: `0x${string}`,
  provider: StaticJsonRpcProvider | Provider,
) => {
  const triggerResolver = new ethers.Contract(
    resolverAddress,
    RESOLVER_VALIDATE_ABI,
    provider as unknown as JsonRpcProvider,
  );

  const triggerArgs = ethers.hexlify(rawResolverArgs);
  const returnedValue = await triggerResolver.validate?.(triggerArgs);

  return returnedValue;
};
