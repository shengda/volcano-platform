import { getZeroExQuote } from "../zero-ex/getZeroEx";
import { ZeroExApiArgsWrapperSchema } from "../zero-ex/types";
import { Tx, CALL } from "./types";
import { encodeMulti } from "ethers-multisend";
import { getAutomationManagerOwner, setAllowance } from "./utils";
import { NULL_ADDRESS } from "../../../constants";
import { GelatoSecrets } from "../types";
import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { JsonRpcProvider, Provider } from "ethers";

export const generateZeroExTransaction = async ({
  transactionArgs,
  automationManagerAddress,
  provider,
  secrets,
}: {
  transactionArgs: string;
  automationManagerAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  secrets?: GelatoSecrets;
}): Promise<Tx> => {
  const parsedArgs = ZeroExApiArgsWrapperSchema.parse(
    JSON.parse(transactionArgs),
  );

  const ownerAddress = await getAutomationManagerOwner(
    automationManagerAddress,
    provider as unknown as JsonRpcProvider,
  );

  const quote = await getZeroExQuote({ parsedArgs, secrets, ownerAddress });
  const swapTx: Tx = {
    to: quote.to,
    data: quote.data,
    value: quote.value,
    operation: CALL,
  };

  if (quote.allowanceTarget === NULL_ADDRESS) {
    return swapTx;
  }

  const allowanceTx = setAllowance({
    tokenAddress: quote.sellTokenAddress,
    spender: quote.allowanceTarget,
    amount: quote.sellAmount,
  });

  const batch = encodeMulti([allowanceTx, swapTx]);
  return {
    to: batch.to,
    data: batch.data,
    value: batch.value,
    operation: batch.operation!,
  };
};
