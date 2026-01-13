import { CreateUpdatePolicyTransactionInput } from "../graphql/generated/graphql";
import { createUpdatePolicyTransaction } from "./createUpdatePolicyTransaction";
import { createSafeTx, executeSafeTransaction } from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";

export async function createUpdatePolicy({
  input,
  safe,
}: Readonly<{
  input: CreateUpdatePolicyTransactionInput;
  safe: TypedSafe;
}>) {
  const policyTx = await createUpdatePolicyTransaction(input);

  const policyTxData = await createSafeTx(safe.chainId, safe.address, {
    nonce: policyTx.nonce,
    to: policyTx.txData.to,
    value: policyTx.txData.value.toString(),
    data: policyTx.txData.data,
    operation: policyTx.txData.operation,
  });
  const signature = await safe.safe.signTypedData(policyTxData.safeTx, "v4");
  policyTxData.safeTx.addSignature(signature);

  const txResult = await executeSafeTransaction({
    chainId: safe.chainId,
    safeAddress: safe.address,
    txData: policyTxData.safeTx.data,
    signatures: [],
    txOptions: {
      gasLimit: 1_000_000,
    },
  });
  const receipt = await txResult.transactionResponse?.wait();
  if (receipt === undefined) {
    throw new Error("Failed to execute createUpdatePolicy transaction!");
  }
}
