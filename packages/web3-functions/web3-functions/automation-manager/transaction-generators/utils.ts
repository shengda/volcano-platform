import { ethers, Interface, JsonRpcProvider } from "ethers";
import { CALL, Tx } from "./types";
import { AUTOMATION_MANAGER_ABI, ERC20_ABI } from "../constants";

export const setAllowance = ({
  tokenAddress,
  spender,
  amount,
}: {
  tokenAddress: string;
  spender: string;
  amount: string;
}): Tx => {
  return {
    to: tokenAddress,
    value: "0",
    data: new Interface(ERC20_ABI).encodeFunctionData("approve", [
      spender,
      amount,
    ]),
    operation: CALL,
  };
};

export const getAutomationManagerOwner = async (
  automationManager: string,
  provider: JsonRpcProvider,
): Promise<string> => {
  const automationManagerContract = new ethers.Contract(
    automationManager,
    AUTOMATION_MANAGER_ABI,
    provider,
  );

  const owner = await automationManagerContract.owner?.();
  if (!owner) {
    throw new Error("Unable to retrieve automation manager owner");
  }
  return owner;
};
