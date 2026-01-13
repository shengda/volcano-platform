import { drizzle } from "../../database";
import {
  delegateSmartContractTransactions,
  delegateSwaps,
  delegateTransfers,
  ownerSmartContractTransactions,
  ownerSwaps,
  ownerTransfers,
  policyUpdateTransactions,
  rejectTransactions,
  SafeId,
  safeIntents,
  safeIntentsGroups,
  safeOwnershipTransactions,
  signatures,
  startAutomationTransactions,
  walletConnectTxs,
} from "../../database/schema";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";

type Signature = Pick<typeof signatures.$inferInsert, "walletId" | "signature">;

export const insertOwnerTransfer = (
  transaction: typeof ownerTransfers.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(ownerTransfers)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error("Something went wrong when inserting an owner transfer");
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, ownerTransferId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertOwnerSwap = (
  transaction: typeof ownerSwaps.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(ownerSwaps)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error("Something went wrong when inserting an owner swap");
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, ownerSwapId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertOwnerSmartContractTransaction = (
  transaction: typeof ownerSmartContractTransactions.$inferInsert,
  signature: Signature | undefined,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(ownerSmartContractTransactions)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting an owner smart contract transaction",
      );
    }

    if (!signature) {
      return newTx;
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, ownerSmartContractTransactionId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertRejectTransaction = (
  transaction: typeof rejectTransactions.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(rejectTransactions)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a reject transaction",
      );
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, rejectTransactionId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertSafeOwnershipTransaction = (
  transaction: typeof safeOwnershipTransactions.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(safeOwnershipTransactions)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a safe ownership transaction",
      );
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, safeOwnershipTransactionId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertPolicyUpdateTransaction = (
  transaction: typeof policyUpdateTransactions.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(policyUpdateTransactions)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a policy update transaction",
      );
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, policyUpdateTransactionId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertStartAutomationTransaction = (
  transaction: typeof startAutomationTransactions.$inferInsert,
  signature: Signature | undefined,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(startAutomationTransactions)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a policy update transaction",
      );
    }

    if (signature) {
      const [confirmation] = await tx
        .insert(signatures)
        .values({ ...signature, startAutomationTransactionId: newTx.id })
        .onConflictDoNothing()
        .returning();

      if (confirmation === undefined) {
        throw new Error("Failed to add signature");
      }
    }

    return newTx;
  });
};

export const insertDelegateTransfer = (
  transaction: typeof delegateTransfers.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(delegateTransfers)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a delegate transfer",
      );
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, delegateTransferId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertDelegateSwap = (
  transaction: typeof delegateSwaps.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(delegateSwaps)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error("Something went wrong when inserting a delegate swap");
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, delegateSwapId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertDelegateSmartContractTransaction = (
  transaction: typeof delegateSmartContractTransactions.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(delegateSmartContractTransactions)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a delegate smart contract transaction",
      );
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, delegateSmartContractTransactionId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};

export const insertSafeIntent = (
  transaction: typeof safeIntents.$inferInsert,
  signature: Signature | undefined,
) => {
  return drizzle().transaction(async (tx) => {
    const [newTx] = await tx
      .insert(safeIntents)
      .values(transaction)
      .onConflictDoNothing()
      .returning();

    if (newTx === undefined) {
      throw new Error("Something went wrong when inserting an owner transfer");
    }
    if (signature) {
      const [confirmation] = await tx
        .insert(signatures)
        .values({ ...signature, safeIntentId: newTx.id })
        .onConflictDoNothing()
        .returning();

      if (confirmation === undefined) {
        throw new Error("Failed to add signature");
      }
    }

    return newTx;
  });
};

export const insertSafeIntents = (
  transactions: (typeof safeIntents.$inferInsert)[],
) => {
  return drizzle().transaction(async (tx) => {
    const newTxs = await tx
      .insert(safeIntents)
      .values(transactions)
      .onConflictDoNothing()
      .returning();

    if (newTxs.length === 0) {
      throw new Error("Something went wrong when inserting safe intents");
    }

    return newTxs;
  });
};

export const insertSafeIntentGroup = (safeId: SafeId) => {
  return drizzle().transaction(async (tx) => {
    const [newGroup] = await tx
      .insert(safeIntentsGroups)
      .values({ safeId })
      .onConflictDoNothing()
      .returning();

    if (newGroup === undefined) {
      throw new Error("Something went wrong when inserting an owner transfer");
    }

    return newGroup;
  });
};

export const insertWalletConnectTx = (
  transaction: typeof walletConnectTxs.$inferInsert,
  signature: Signature,
) => {
  return drizzle().transaction(async (tx) => {
    let newTx;
    try {
      const [newesTx] = await tx
        .insert(walletConnectTxs)
        .values(transaction)
        .returning();
      newTx = newesTx;
    } catch (e) {
      LOG.error("Error inserting wallet connect tx", e);
    }

    if (newTx === undefined) {
      throw new Error(
        "Something went wrong when inserting a wallet connect tx",
      );
    }

    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, walletConnectTxId: newTx.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }

    return newTx;
  });
};
