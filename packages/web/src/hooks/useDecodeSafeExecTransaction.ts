import { gnosisSafeABI } from "@fountain/protocol-sdk";
import { useMemo } from "react";
import { decodeFunctionData } from "viem";

export const useDecodeSafeExecTransaction = (data?: string) => {
  return useMemo(() => {
    if (!data) return undefined;
    try {
      const decoded = decodeFunctionData({
        abi: gnosisSafeABI,
        data: data as `0x${string}`,
      });
      if (decoded.functionName === "execTransaction")
        return {
          to: decoded.args[0],
          value: decoded.args[1],
          data: decoded.args[2],
          operation: decoded.args[3],
          safeTxGas: decoded.args[4],
          baseGas: decoded.args[5],
          gasPrice: decoded.args[6],
          gasToken: decoded.args[7],
          refundReceiver: decoded.args[8],
          signatures: decoded.args[9],
        } as const;
      return undefined;
    } catch (e) {
      return undefined;
    }
  }, [data]);
};
