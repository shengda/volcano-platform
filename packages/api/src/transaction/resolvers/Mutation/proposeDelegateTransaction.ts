import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { mapDelegateSmartContractTransaction } from "../../mapping/mapDelegateSmartContractTransaction";
import { mapDelegateSwap } from "../../mapping/mapDelegateSwap";
import { mapDelegateTransfer } from "../../mapping/mapDelegateTransfer";
import { TransactionContext } from "../../mapping/mapTransaction";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getNextTransactionIndex } from "@fountain/drizzle/src/transaction/database/getNextTransactionIndex";
import {
  insertDelegateSmartContractTransaction,
  insertDelegateSwap,
  insertDelegateTransfer,
} from "@fountain/drizzle/src/transaction/database/insertTransactions";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  SafeCache,
  NO_SAFE_AT_ADDRESS,
  getAllDelegates,
  verifyDelegateTxSignature,
  decodeTransferData,
  DelegateTxData,
  createDelegateTxHash,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const proposeDelegateTransaction: NonNullable<
  MutationResolvers["proposeDelegateTransaction"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const chainId = dbSafe.chainId;

  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }

  const delegateWallet = await getOrgWalletByAddress(
    dbSafe.organizationId,
    input.signerAddress,
  );
  if (!delegateWallet) throw new Error("Owner wallet not registered");

  const allDelegates = await getAllDelegates(input.groupId, chainId);
  if (!allDelegates.includes(input.signerAddress)) {
    throw new Error("Signer is not a delegate");
  }

  const transactionIndex = await getNextTransactionIndex({
    safeId: dbSafe.id,
    delegate: input.signerAddress,
  });

  const delegateTx = {
    safe: safeAddress.toString(),
    delegate: input.signerAddress,
    groupId: input.groupId,
    to: input.txData.to,
    value: input.txData.value.toString(),
    data: input.txData.data,
    operation: input.txData.operation,
    transactionIndex: transactionIndex.toString(),
  } as const satisfies DelegateTxData;

  const delegateTxHash = createDelegateTxHash(chainId, delegateTx);

  const isValid = verifyDelegateTxSignature({
    chainId: chainId,
    signerAddress: input.signerAddress,
    signature: input.signature,
    delegateTx: delegateTx,
  });
  if (!isValid) throw new Error("Invalid signature");

  switch (input.txType) {
    case "DelegateTransfer": {
      const transferData = decodeTransferData({
        to: input.txData.to,
        value: input.txData.value,
        data: input.txData.data,
      });

      const delegateTransfer = await insertDelegateTransfer(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          delegateTxHash: delegateTxHash,
          transactionIndex: transactionIndex,
          delegate: input.signerAddress,
          groupId: input.groupId,
          tokenAddress: transferData.tokenAddress,
          toAddress: transferData.toAddress,
          amount: transferData.amount,
          status: "ACTIVE",
        },
        {
          walletId: delegateWallet.id,
          signature: input.signature,
        },
      );

      const context = TransactionContext.make({
        tx: delegateTransfer,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapDelegateTransfer({
        tx: delegateTransfer,
        context: context,
      });
    }
    case "DelegateSwap": {
      const swapData = input.metadata?.swap;
      if (!swapData) throw new Error("Invalid swap data");

      const delegateSwap = await insertDelegateSwap(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          delegateTxHash: delegateTxHash,
          transactionIndex: transactionIndex,
          delegate: input.signerAddress,
          groupId: input.groupId,
          sellToken: swapData.sellToken,
          buyToken: swapData.buyToken,
          sellAmount: swapData.sellAmount,
          buyAmount: swapData.buyAmount,
          recipient: swapData.recipient,
          type: swapData.type,
          status: "ACTIVE",
        },
        {
          walletId: delegateWallet.id,
          signature: input.signature,
        },
      );

      const context = TransactionContext.make({
        tx: delegateSwap,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapDelegateSwap({
        tx: delegateSwap,
        context: context,
      });
    }
    case "DelegateBatchTransaction":
    case "DelegateSmartContractTransaction": {
      const delegateTx = await insertDelegateSmartContractTransaction(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          delegateTxHash: delegateTxHash,
          transactionIndex: transactionIndex,
          delegate: input.signerAddress,
          groupId: input.groupId,
        },
        {
          walletId: delegateWallet.id,
          signature: input.signature,
        },
      );

      const context = TransactionContext.make({
        tx: delegateTx,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapDelegateSmartContractTransaction({
        tx: delegateTx,
        context: context,
      });
    }
  }
};
