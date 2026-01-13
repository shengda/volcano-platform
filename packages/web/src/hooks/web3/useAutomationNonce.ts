import { OrganizationSafeCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { getContractAddress } from "@fountain/protocol-sdk";
import { automationManagerABI } from "@fountain/protocol-sdk/src/automations";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";
import { useReadContract } from "wagmi";

export const useAutomationNonce = (safe?: OrganizationSafeCompact) => {
  const contractAddress = useMemo(() => {
    if (!safe) return undefined;
    try {
      return getContractAddress(
        ChainId.ofIntOrThrow(BigInt(safe.chainId)),
        "automationManager",
      );
    } catch (e) {
      console.error(e);
      return undefined;
    }
  }, [safe]);

  return useReadContract({
    abi: automationManagerABI,
    address: contractAddress,
    functionName: "automationNonces",
    args: [safe?.safeAddress as `0x${string}`],
    query: {
      enabled: safe !== undefined,
      refetchOnMount: "always",
    },
  });
};
