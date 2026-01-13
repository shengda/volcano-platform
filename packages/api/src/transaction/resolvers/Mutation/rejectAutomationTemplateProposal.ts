import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { getTransactionConfirmations } from "../../util/getTransactionConfirmations";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { FountainId } from "@fountain/common/src/FountainId";
import { startAutomationTransactionIdPrefix } from "@fountain/drizzle";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { deleteStartAutomationTransaction } from "@fountain/drizzle/src/transaction/database/deleteStartAutomationTransaction";

export const rejectAutomationTemplateProposal: NonNullable<
  MutationResolvers["rejectAutomationTemplateProposal"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const confirmations = await getTransactionConfirmations({
    transactionId: input.transactionId,
    safeAddress: dbSafe.address,
    chainId: dbSafe.chainId,
  });

  if (confirmations.length) {
    throw new Error("Cannot reject: transaction has signatures");
  }

  if (
    !FountainId.isFountainId(
      startAutomationTransactionIdPrefix,
      input.transactionId,
    )
  ) {
    throw new Error("Invalid transaction ID");
  }

  await deleteStartAutomationTransaction(input.transactionId);

  return true;
};
