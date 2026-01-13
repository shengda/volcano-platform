import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { mapOwnerSmartContractTransaction } from "../../mapping/mapOwnerSmartContractTransaction";
import { mapOwnerSwap } from "../../mapping/mapOwnerSwap";
import { mapOwnerTransfer } from "../../mapping/mapOwnerTransfer";
import { mapRejectTransaction } from "../../mapping/mapRejectTransaction";
import { mapSafeOwnershipUpdateTransaction } from "../../mapping/mapSafeOwnershipUpdateTransaction";
import { mapStartAutomationTransaction } from "../../mapping/mapStartAutomationTransaction";
import { TransactionContext } from "../../mapping/mapTransaction";
import { mapUpdatePolicyTransaction } from "../../mapping/mapUpdatePolicyTransaction";
import { mapWalletConnectTransaction } from "../../mapping/mapWalletConnectTransaction";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { unreachable } from "@fountain/common/src/Assert";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import {
  insertOwnerSmartContractTransaction,
  insertOwnerSwap,
  insertOwnerTransfer,
  insertPolicyUpdateTransaction,
  insertRejectTransaction,
  insertSafeOwnershipTransaction,
  insertStartAutomationTransaction,
  insertWalletConnectTx,
} from "@fountain/drizzle/src/transaction/database/insertTransactions";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  SafeCache,
  NO_SAFE_AT_ADDRESS,
  decodeMultiSendPolicyChange,
  decodeSafeOwnershipUpdateTransaction,
  decodeTransferData,
  createSafeTx,
  verifySafeTxSignature,
  decodeRejectTransaction,
} from "@fountain/protocol-sdk";
import {
  decodeCancelAutomationTransaction,
  decodeCreateAutomationTransaction,
  decodeCreateOffchainAutomationTransaction,
} from "@fountain/protocol-sdk/src/automations";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { isHexString } from "ethers";

export const proposeOwnerTransaction: NonNullable<
  MutationResolvers["proposeOwnerTransaction"]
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
  const typedSafe = new TypedSafe(safeAddress, chainId, safeSdk);
  const onChainNonce = await typedSafe.safe.getNonce();
  if (input.nonce < onChainNonce) throw new Error("Invalid nonce");

  const ownerAddresses = await typedSafe.getOwners();
  if (!ownerAddresses.includes(input.signerAddress)) {
    throw new Error("Signer is not an owner");
  }

  const ownerWallet = await getOrgWalletByAddress(
    dbSafe.organizationId,
    input.signerAddress,
  );
  if (!ownerWallet) throw new Error("Owner wallet not registered");

  const { safeTx, safeTxHash } = await createSafeTx(chainId, safeAddress, {
    to: input.txData.to,
    value: input.txData.value.toString(),
    data: input.txData.data,
    operation: input.txData.operation,
    nonce: input.nonce,
  });
  const safeVersion = await safeSdk.getContractVersion();
  const isValid = verifySafeTxSignature({
    safeAddress: safeAddress,
    safeVersion: safeVersion,
    chainId: chainId,
    signerAddress: input.signerAddress,
    signature: input.signature,
    safeTransactionData: safeTx.data,
  });
  if (!isValid) throw new Error("Invalid signature");

  switch (input.txType) {
    case "OwnerTransfer": {
      const transferData = decodeTransferData({
        to: input.txData.to,
        value: input.txData.value,
        data: input.txData.data,
      });
      const ownerTransfer = await insertOwnerTransfer(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
          tokenAddress: transferData.tokenAddress,
          toAddress: transferData.toAddress,
          amount: transferData.amount,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const transferContext = TransactionContext.make({
        tx: ownerTransfer,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapOwnerTransfer({
        tx: ownerTransfer,
        context: transferContext,
      });
    }
    case "OwnerSwap": {
      const swapData = input.metadata?.swap;
      if (!swapData) throw new Error("Invalid swap data");

      const ownerSwap = await insertOwnerSwap(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
          sellToken: swapData.sellToken,
          buyToken: swapData.buyToken,
          sellAmount: swapData.sellAmount,
          buyAmount: swapData.buyAmount,
          recipient: swapData.recipient,
          type: swapData.type,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const swapContext = TransactionContext.make({
        tx: ownerSwap,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapOwnerSwap({
        tx: ownerSwap,
        context: swapContext,
      });
    }
    case "OwnerBatchTransaction":
    case "OwnerSmartContractTransaction": {
      const ownerSmartContractTx = await insertOwnerSmartContractTransaction(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const txContext = TransactionContext.make({
        tx: ownerSmartContractTx,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapOwnerSmartContractTransaction({
        tx: ownerSmartContractTx,
        context: txContext,
      });
    }
    case "RejectTransaction": {
      const rejectData = decodeRejectTransaction({
        safeAddress: safeAddress,
        to: input.txData.to,
        value: input.txData.value,
        data: input.txData.data,
      });
      const rejectTransaction = await insertRejectTransaction(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: rejectData.to,
          value: rejectData.value.toString(),
          data: rejectData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const rejectContext = TransactionContext.make({
        tx: rejectTransaction,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapRejectTransaction({
        tx: rejectTransaction,
        context: rejectContext,
      });
    }
    case "SafeOwnershipUpdateTransaction": {
      const ownershipUpdateData = decodeSafeOwnershipUpdateTransaction({
        data: input.txData.data,
      });
      const ownersToAdd =
        ownershipUpdateData.kind === "SetOwnersAndThreshold"
          ? [...ownershipUpdateData.addOwners.values()]
          : null;
      const ownersToRemove =
        ownershipUpdateData.kind === "SetOwnersAndThreshold"
          ? [...ownershipUpdateData.removeOwners.values()]
          : null;
      const safeOwnershipTransaction = await insertSafeOwnershipTransaction(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
          newThreshold: ownershipUpdateData.newThreshold,
          ownersToAdd: ownersToAdd,
          ownersToRemove: ownersToRemove,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const context = TransactionContext.make({
        tx: safeOwnershipTransaction,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapSafeOwnershipUpdateTransaction({
        tx: safeOwnershipTransaction,
        context: context,
      });
    }
    case "UpdatePolicyTransaction": {
      const policyChangeData = decodeMultiSendPolicyChange(
        input.txData.data,
        chainId,
      );

      if (!policyChangeData.length) throw new Error("Invalid policy change");
      const policyUpdateTransaction = await insertPolicyUpdateTransaction(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const policyContext = TransactionContext.make({
        tx: policyUpdateTransaction,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapUpdatePolicyTransaction({
        tx: policyUpdateTransaction,
        context: policyContext,
      });
    }
    case "StartAutomationTransaction": {
      let taskId: `0x${string}` | undefined;

      const cancelTxData = decodeCancelAutomationTransaction(input.txData.data);
      if (cancelTxData) {
        if (!isHexString(cancelTxData.taskId)) {
          throw new Error("Invalid task ID for cancel automation tx");
        }
        taskId = cancelTxData.taskId;
      } else if (
        decodeCreateAutomationTransaction(input.txData.data) ||
        decodeCreateOffchainAutomationTransaction(input.txData.data)
      ) {
        if (input.metadata?.taskId?.startsWith("0x")) {
          taskId = input.metadata?.taskId as `0x${string}`;
        } else {
          throw new Error("Invalid automation taskId");
        }
      } else {
        throw new Error("Invalid automation data");
      }

      const automationTransaction = await insertStartAutomationTransaction(
        {
          createdBy: authInfo.user!.id,
          safeId: dbSafe.id,
          safeTxHash: safeTxHash,
          to: input.txData.to,
          value: input.txData.value.toString(),
          data: input.txData.data,
          operation: input.txData.operation,
          nonce: input.nonce,
          type: requireNotNullish(input.automationType),
          taskId,
          name: input.metadata?.automationName,
        },
        {
          walletId: ownerWallet.id,
          signature: input.signature,
        },
      );

      const automationContext = TransactionContext.make({
        tx: automationTransaction,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapStartAutomationTransaction({
        tx: automationTransaction,
        context: automationContext,
      });
    }
    case "WalletConnectTransaction": {
      if (!input.metadata?.walletConnectDetails)
        throw new Error("Invalid metadata");

      const formattedRequest = {
        ...input.txData,
        value: input.txData.value.toString(),
        safeId: input.safeId,
        nonce: input.nonce,
        safeTxHash,
        createdBy: authInfo.user.id,
        userTitle: input.metadata.walletConnectDetails.userTitle,
        eventId: input.metadata.walletConnectDetails.eventId,
        userDescription: input.metadata.walletConnectDetails.userDescription,
        pairingTopic: input.metadata.walletConnectDetails.pairingTopic,
        topic: input.metadata.walletConnectDetails.topic,
        sourceName: input.metadata.walletConnectDetails.sourceName,
        requestPayload: input.metadata.walletConnectDetails.requestPayload,
      };

      const insertedTx = await insertWalletConnectTx(formattedRequest, {
        walletId: ownerWallet.id,
        signature: input.signature,
      });
      const mapWalletConnectContext = TransactionContext.make({
        tx: insertedTx,
        safe: {
          address: safeAddress,
          chainId: chainId,
        },
        authUser: authInfo,
      });

      return mapWalletConnectTransaction({
        tx: insertedTx,
        context: mapWalletConnectContext,
      });
    }
    default:
      unreachable(input.txType);
      throw new Error("Invalid transaction type");
  }
};
