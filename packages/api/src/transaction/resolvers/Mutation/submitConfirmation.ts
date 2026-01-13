import {
  TransactionContext,
  mapTransaction,
} from "../../mapping/mapTransaction";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import {
  createSignature,
  getSignatures,
} from "@fountain/drizzle/src/transaction/database/getSignatures";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { Transaction } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getOrgWalletByAddressAndType } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  createSafeTx,
  verifyDelegateTxSignature,
  verifySafeTxSignature,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const submitConfirmation: NonNullable<
  MutationResolvers["submitConfirmation"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const tx = await getTransactionById(input.transactionId);
  assertOrganizationAccess(authInfo.user, tx.organizationId);
  // TODO: also check user permissions.

  const signerAddress = Address.ofString(input.signerAddress);
  if (signerAddress === undefined) throw new Error("Invalid address");

  const wallet = await getOrgWalletByAddressAndType(
    tx.organizationId,
    signerAddress,
    "INTERNAL",
  );
  if (!wallet) throw new Error("Wallet not found");

  const safeAddress = Address.ofString(tx.safeAddress);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const chainId = tx.chainId;

  const isValid = await isValidSignature({
    safeAddress,
    chainId,
    signerAddress,
    signature: input.signature,
    tx: tx,
  });

  if (!isValid) throw new Error("Invalid signature");

  const existingSig = await getSignatures({
    transactionId: tx.id,
    walletId: wallet.id,
  });

  const context = TransactionContext.make({
    tx: { id: tx.id },
    safe: {
      address: safeAddress,
      chainId: chainId,
    },
    authUser: authInfo,
  });

  if (existingSig[0]) {
    return mapTransaction({ tx, context });
  }

  const [signature] = await createSignature({
    transactionId: tx.id,
    walletId: wallet.id,
    signature: input.signature,
  });

  if (!signature) throw new Error("Failed to add signature");

  return mapTransaction({ tx, context });
};

const isValidSignature = async ({
  safeAddress,
  chainId,
  signerAddress,
  signature,
  tx,
}: {
  safeAddress: Address;
  chainId: ChainId;
  signerAddress: Address;
  signature: string;
  tx: Transaction;
}): Promise<boolean> => {
  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }

  const isOwner = await safeSdk.isOwner(signerAddress);
  let isValid = false;
  if ("nonce" in tx) {
    if (!isOwner) throw new Error("Signer is not an owner");
    const ownerTx = await createSafeTx(chainId, safeAddress, {
      to: tx.to,
      value: tx.value,
      data: tx.data,
      operation: tx.operation,
      nonce: tx.nonce,
    });
    const safeVersion = await safeSdk.getContractVersion();
    isValid = verifySafeTxSignature({
      safeAddress: safeAddress,
      safeVersion: safeVersion,
      chainId: chainId,
      signerAddress: signerAddress,
      signature: signature,
      safeTransactionData: ownerTx.safeTx.data,
    });
  } else {
    const isDelegate = tx.delegate === signerAddress;
    if (!isDelegate && !isOwner)
      throw new Error("Signer is not an owner nor delegate");
    isValid = verifyDelegateTxSignature({
      chainId: chainId,
      signerAddress: signerAddress,
      signature: signature,
      delegateTx: {
        to: tx.to,
        value: tx.value,
        data: tx.data,
        operation: tx.operation,
        delegate: tx.delegate,
        safe: tx.safeAddress,
        groupId: tx.groupId,
        transactionIndex: tx.transactionIndex.toString(),
      },
    });
  }

  return isValid;
};
