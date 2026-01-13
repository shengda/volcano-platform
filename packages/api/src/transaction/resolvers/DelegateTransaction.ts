import { DelegateTransactionResolvers } from "../../graphql/generated/types.generated";
import { getSafeById, mapSafe } from "../../safe/resolvers/Query/safe";
import { Arrays } from "@fountain/common/src/Arrays";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { getRecommendedPolicyForType } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";
import {
  SafeCache,
  NO_SAFE_AT_ADDRESS,
  getDelegateTxExecutionDetails,
} from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export const DelegateTransaction = {
  async createdBy({ createdById }) {
    const user = await getUser(createdById);

    // TODO: should getUser do this?
    if (user === undefined) {
      throw new Error("User not found");
    }

    return user;
  },
  async safe({ safeId }) {
    const safe = await getSafeById(safeId);
    return mapSafe(safe);
  },
  async status(tx) {
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      tx.chainId,
      tx.safeAddress,
    );
    if (safeSdk === NO_SAFE_AT_ADDRESS) throw new Error("No safe found!");
    const typedSafe = new TypedSafe(tx.safeAddress, tx.chainId, safeSdk);

    const delegateTx = await getDelegateTxExecutionDetails({
      chainId: typedSafe.chainId,
      safeAddress: typedSafe.address,
      delegateTxHash: TransactionHash.ofStringOrThrow(tx.delegateTxHash),
    });

    if (delegateTx?.isSuccessful === true) {
      return "Executed";
    }

    const transaction = await getTransactionById(tx.transactionId);

    if (
      (transaction.tableName === "delegate_transfers" ||
        transaction.tableName === "delegate_swaps" ||
        transaction.tableName === "delegate_smart_contract_transactions") &&
      transaction.status === "REJECTED"
    ) {
      return "Rejected";
    }

    if (delegateTx?.isSuccessful === false) {
      return "Failed";
    }

    const policyRule = await getRecommendedPolicyForType(tx);

    const confirmationsRequired = Number(
      policyRule?.confirmationsRequired ?? 256,
    );

    const confirmations = await tx.context.confirmations();
    const ownerConfirmationCount = confirmations.filter(
      (x) => x.signerClassification === "Owner",
    ).length;

    if (ownerConfirmationCount >= confirmationsRequired) {
      return "ReadyToExecute";
    }

    return "NeedsApprovals";
  },
  async confirmationDetails(tx) {
    const [owners, confirmations, callerWalletAddresses] = await Promise.all([
      tx.context.owners(),
      tx.context.confirmations(),
      tx.context.callerWalletAddresses(),
    ]);

    const confirmationAddresses = confirmations.map((x) => x.wallet.address);
    const remainingOwnerGroups = Arrays.groupBy<"caller" | "other", Address>(
      owners.filter((x) => !confirmationAddresses.includes(x)),
      (owner) => {
        if (callerWalletAddresses.includes(owner)) return "caller";
        return "other";
      },
    );

    const policyRule = await getRecommendedPolicyForType(tx);

    return {
      confirmations: confirmations.map((x) => x),
      confirmationsRequired: Number(policyRule?.confirmationsRequired ?? 256),
      callerOwners: [...(remainingOwnerGroups.get("caller") ?? [])],
      otherRemainingOwners: [...(remainingOwnerGroups.get("other") ?? [])],
    };
  },
  async executionDetails({ delegateTxHash, safeAddress, chainId }) {
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      chainId,
      safeAddress,
    );
    if (safeSdk === NO_SAFE_AT_ADDRESS) throw new Error("No safe found!");
    const typedSafe = new TypedSafe(safeAddress, chainId, safeSdk);

    const delegateTx = await getDelegateTxExecutionDetails({
      chainId: typedSafe.chainId,
      safeAddress: typedSafe.address,
      delegateTxHash: TransactionHash.ofStringOrThrow(delegateTxHash),
    });
    if (!delegateTx) return undefined;

    return {
      isSuccessful: delegateTx.isSuccessful,
      transactionHash: delegateTx.transactionHash,
      executedAt: delegateTx.timestamp,
    };
  },
} as const satisfies DelegateTransactionResolvers;
