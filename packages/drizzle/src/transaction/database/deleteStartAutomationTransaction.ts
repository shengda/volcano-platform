import { drizzle } from "../../database";
import {
  StartAutomationTransactionId,
  startAutomationTransactionIdPrefix,
} from "./schema";
import { startAutomationTransactions } from "./schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { eq } from "drizzle-orm";

export const deleteStartAutomationTransaction = async (
  transactionId: StartAutomationTransactionId,
) => {
  // extra safety checks for deletion
  requireNotNullish(transactionId);
  if (
    !FountainId.isFountainId(startAutomationTransactionIdPrefix, transactionId)
  ) {
    throw new Error("Invalid transaction ID");
  }

  await drizzle()
    .delete(startAutomationTransactions)
    .where(eq(startAutomationTransactions.id, transactionId));
};
