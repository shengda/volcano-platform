import type { QueryResolvers } from "../../../graphql/generated/types.generated";
import { mapStartAutomationTransaction } from "../../mapping/mapStartAutomationTransaction";
import { TransactionContext } from "../../mapping/mapTransaction";
import { FountainId } from "@fountain/common/src/FountainId";
import { startAutomationTransactionIdPrefix } from "@fountain/drizzle";
import { hexOrThrow } from "@fountain/drizzle/src/helpers/strings";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getStartAutomationTransactions } from "@fountain/drizzle/src/transaction/database/getTransactions";

export const getAutomationTransaction: NonNullable<
  QueryResolvers["getAutomationTransaction"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo || !authInfo.user) throw new Error("Unauthenticated");

  if (input.taskId && !input.transactionId && !input.type) {
    throw new Error(
      "Must provide type when requesting automation transaction by task ID",
    );
  }

  if (
    input.transactionId &&
    !FountainId.isFountainId(
      startAutomationTransactionIdPrefix,
      input.transactionId,
    )
  ) {
    throw new Error("Invalid transaction ID");
  }

  const automationTxs = await getStartAutomationTransactions({
    taskId: input.taskId ? hexOrThrow(input.taskId) : undefined,
    automationTxTypes: input.type ? [input.type] : undefined,
    transactionId: input.transactionId ?? undefined,
  });

  if (automationTxs.length === 0) return undefined;

  // Multiple automation transactions with the same task ID are allowed only
  // for "cancel" transactions. In this case, we want to return the most recent one.
  const automationTx = automationTxs.toSorted(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  )[0]!;

  assertOrganizationAccess(authInfo.user, automationTx.organizationId);

  const context = TransactionContext.make({
    tx: automationTx,
    safe: {
      address: automationTx.safeAddress,
      chainId: automationTx.chainId,
    },
    authUser: authInfo,
  });

  return mapStartAutomationTransaction({ tx: automationTx, context });
};
