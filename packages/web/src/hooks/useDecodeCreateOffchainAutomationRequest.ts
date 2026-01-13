import { automationManagerABI } from "@fountain/protocol-sdk/src/automations";
import { useMemo } from "react";
import { decodeFunctionData } from "viem";

export const useDecodeCreateOffchainAutomationRequest = (
  calldata?: `0x${string}`,
) => {
  return useMemo(() => {
    if (!calldata) return { automationRequest: undefined };
    try {
      const decoded = decodeFunctionData({
        abi: automationManagerABI,
        data: calldata as `0x${string}`,
      });

      if (decoded.functionName === "createOffchainAutomation")
        return {
          automationRequest: decoded.args[0],
        };

      throw new Error("invalid");
    } catch (e) {
      return { error: "Calldata is not for createOffchainAutomation" };
    }
  }, [calldata]);
};
