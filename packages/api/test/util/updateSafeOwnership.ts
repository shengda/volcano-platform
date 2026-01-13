import { CreateSafeOwnershipUpdateTransactionInput } from "../graphql/generated/graphql";
import { createSafeOwnershipUpdateTransaction } from "./createSafeOwnershipUpdateTransaction";
import { createSafeTx, executeSafeTransaction } from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";

export async function updateSafeOwnership(
  typedSafe: TypedSafe,
  input: CreateSafeOwnershipUpdateTransactionInput,
): Promise<void> {
  const tx = await createSafeOwnershipUpdateTransaction(input);

  const ownershipTx = await createSafeTx(typedSafe.chainId, typedSafe.address, {
    nonce: tx.nonce,
    to: tx.txData.to,
    value: tx.txData.value.toString(),
    data: tx.txData.data,
    operation: tx.txData.operation,
  });

  await executeSafeTransaction({
    chainId: typedSafe.chainId,
    safeAddress: typedSafe.address,
    txData: ownershipTx.safeTx.data,
    signatures: [],
    txOptions: {
      gasLimit: 1_000_000,
    },
  });
}
