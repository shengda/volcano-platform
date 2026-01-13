import {
  TransactionId,
  getDelegateSmartContractTransaction,
  getDelegateSwaps,
  getDelegateTransfers,
  getOwnerSmartContractTransactions,
  getOwnerSwaps,
  getOwnerTransfers,
  getPolicyUpdateTransctions,
  getRejectTransactions,
  getSafeOwnershipTransactions,
  getStartAutomationTransactions,
  getWalletConnectTransactions,
} from "./getTransactions";
import {
  ownerTransferIdPrefix,
  delegateTransferIdPrefix,
  rejectTransactionIdPrefix,
  policyUpdateTransactionIdPrefix,
  safeOwnershipTransactionIdPrefix,
  startAutomationTransactionIdPrefix,
  ownerSmartContractTransactionIdPrefix,
  delegateSmartContractTransactionIdPrefix,
  ownerSwapIdPrefix,
  delegateSwapIdPrefix,
  walletConnectTxIdPrefix,
} from "./schema";
import { Arrays } from "@fountain/common/src/Arrays";
import { unreachable } from "@fountain/common/src/Assert";
import { FountainId } from "@fountain/common/src/FountainId";

export const getTransactionById = (transactionId: TransactionId) => {
  if (FountainId.isFountainId(ownerTransferIdPrefix, transactionId)) {
    return getOwnerTransfers({ transactionId }).then(Arrays.head);
  }

  if (FountainId.isFountainId(ownerSwapIdPrefix, transactionId)) {
    return getOwnerSwaps({ transactionId }).then(Arrays.head);
  }

  if (
    FountainId.isFountainId(
      ownerSmartContractTransactionIdPrefix,
      transactionId,
    )
  ) {
    return getOwnerSmartContractTransactions({ transactionId }).then(
      Arrays.head,
    );
  }

  if (FountainId.isFountainId(delegateTransferIdPrefix, transactionId)) {
    return getDelegateTransfers({ transactionId }).then(Arrays.head);
  }

  if (FountainId.isFountainId(delegateSwapIdPrefix, transactionId)) {
    return getDelegateSwaps({ transactionId }).then(Arrays.head);
  }

  if (
    FountainId.isFountainId(
      delegateSmartContractTransactionIdPrefix,
      transactionId,
    )
  ) {
    return getDelegateSmartContractTransaction({ transactionId }).then(
      Arrays.head,
    );
  }

  if (FountainId.isFountainId(rejectTransactionIdPrefix, transactionId)) {
    return getRejectTransactions({ transactionId }).then(Arrays.head);
  }

  if (FountainId.isFountainId(policyUpdateTransactionIdPrefix, transactionId)) {
    return getPolicyUpdateTransctions({ transactionId }).then(Arrays.head);
  }

  if (
    FountainId.isFountainId(safeOwnershipTransactionIdPrefix, transactionId)
  ) {
    return getSafeOwnershipTransactions({ transactionId }).then(Arrays.head);
  }

  if (
    FountainId.isFountainId(startAutomationTransactionIdPrefix, transactionId)
  ) {
    return getStartAutomationTransactions({ transactionId }).then(Arrays.head);
  }

  if (FountainId.isFountainId(walletConnectTxIdPrefix, transactionId)) {
    return getWalletConnectTransactions({ transactionId }).then(Arrays.head);
  }

  return unreachable(transactionId);
};
