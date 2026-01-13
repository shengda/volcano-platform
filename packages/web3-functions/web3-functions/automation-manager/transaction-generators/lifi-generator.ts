import { getLifiQuoteApiCall } from "../lifi/getLifiQuoteApiCall";
import { LifiRequestSchema } from "../lifi/types";
import { Tx, CALL } from "./types";
import { setAllowance } from "./utils";
import { encodeMulti } from "ethers-multisend";
import { GelatoSecrets } from "../types";
import { NATIVE_CURRENCY_ADDRESS, NULL_ADDRESS } from "../../../constants";

export const generateLifiTransaction = async (
  lifiRequestString: string,
  secrets?: GelatoSecrets,
): Promise<Tx> => {
  const parsedSchema = LifiRequestSchema.parse(JSON.parse(lifiRequestString));
  const quote = await getLifiQuoteApiCall(parsedSchema, secrets);
  const swapTx: Tx = {
    to: quote.transactionRequest.to,
    data: quote.transactionRequest.data,
    value: quote.transactionRequest.value,
    operation: CALL,
  };

  if (
    quote.estimate.approvalAddress === NULL_ADDRESS ||
    quote.estimate.approvalAddress.toLowerCase() ===
      NATIVE_CURRENCY_ADDRESS.toLowerCase() // Does this need to be all lower case? Otherwise just use NATIVE_CURRENCY_ADDRESS
  ) {
    return swapTx;
  }

  const allowanceTx = setAllowance({
    tokenAddress: quote.action.fromToken.address,
    spender: quote.estimate.approvalAddress,
    amount: quote.action.fromAmount,
  });

  const batch = encodeMulti([allowanceTx, swapTx]);
  return {
    to: batch.to,
    data: batch.data,
    value: batch.value,
    operation: batch.operation!,
  };
};
