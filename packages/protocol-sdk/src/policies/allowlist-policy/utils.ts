import { FunctionAccess, FunctionAccessTupleType } from "./types";
import { Interface, AbiCoder, keccak256, InterfaceAbi } from "ethers";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();

export const generateFunctionAccessListHash = (
  functionAccessList: FunctionAccess[],
): string => {
  const accesslistBytes = defaultAbiCoder.encode(
    [`${FunctionAccessTupleType}[]`],
    [functionAccessList],
  );

  return keccak256(accesslistBytes);
};

/**
 * Get the function selector for a specific function from an ABI.
 * @param abi - The contract ABI.
 * @param functionName - The name of the function.
 * @returns The function selector.
 */
export const getFunctionSelector = (
  abi: InterfaceAbi,
  functionName: string,
): string => {
  try {
    const iface = new Interface(abi);
    const selector = iface.getFunction(functionName)?.selector;

    return selector ?? "";
  } catch (error) {
    return "";
  }
};
