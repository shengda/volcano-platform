import { gnosisSafeABI } from "@fountain/protocol-sdk";
import { useReadContract } from "wagmi";

export const useSafeOwners = (safeAddress: `0x${string}`, chainId: number) => {
  return useReadContract({
    abi: gnosisSafeABI,
    functionName: "getOwners",
    address: safeAddress,
    chainId,
    query: {
      refetchInterval: 60_000,
    },
  });
};
