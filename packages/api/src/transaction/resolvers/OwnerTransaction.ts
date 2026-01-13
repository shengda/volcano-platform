import { OwnerTransactionResolvers } from "../../graphql/generated/types.generated";
import { getSafeById, mapSafe } from "../../safe/resolvers/Query/safe";
import { Arrays } from "@fountain/common/src/Arrays";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const OwnerTransaction = {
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
  async status({ context, safeTxHash, nonce }) {
    const [confirmations, currentNonce, safeThreshold, executionDetails] =
      await Promise.all([
        context.confirmations(),
        context.currentNonce(),
        context.safeThreshold(),
        context.executedSafeTransactions().then((x) => x.get(safeTxHash)),
      ]);

    if (executionDetails?.isSuccessful === true) {
      return "Executed";
    }

    if (executionDetails?.isSuccessful === false) {
      return "Failed";
    }

    // Do not mark as replaced if there are no signatures (automation template proposal)
    // Once a signature is added, the nonce will be updated
    if (currentNonce > nonce && confirmations.length) {
      return "Replaced";
    }

    const ownerConfirmationsCount = confirmations.filter(
      (x) => x.signerClassification === "Owner",
    ).length;

    const isApproved = ownerConfirmationsCount >= safeThreshold;

    if (isApproved && currentNonce < nonce) {
      return "ReadyToExecuteLater";
    }

    if (isApproved && currentNonce === nonce) {
      return "ReadyToExecute";
    }

    return "NeedsApprovals";
  },
  async confirmationDetails({ context }) {
    const [owners, confirmations, callerWalletAddresses, safeThreshold] =
      await Promise.all([
        context.owners(),
        context.confirmations(),
        context.callerWalletAddresses(),
        context.safeThreshold(),
      ]);

    const confirmationAddresses = confirmations.map((x) => x.wallet.address);
    const remainingOwnerGroups = Arrays.groupBy<"caller" | "other", Address>(
      owners.filter((x) => !confirmationAddresses.includes(x)),
      (owner) => {
        if (callerWalletAddresses.includes(owner)) return "caller";
        return "other";
      },
    );

    return {
      confirmations: confirmations.map((x) => x),
      confirmationsRequired: safeThreshold,
      callerOwners: [...(remainingOwnerGroups.get("caller") ?? [])],
      otherRemainingOwners: [...(remainingOwnerGroups.get("other") ?? [])],
    };
  },
  async executionDetails({ context, safeTxHash }) {
    const safeTxList = await context.executedSafeTransactions();
    const safeTx = safeTxList.get(safeTxHash);
    if (!safeTx) {
      return undefined;
    }
    return {
      isSuccessful: safeTx.isSuccessful,
      transactionHash: safeTx.transactionHash,
      executedAt: safeTx.executedAt,
    };
  },
} as const satisfies OwnerTransactionResolvers;
