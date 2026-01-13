import type { StartAutomationTransactionResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const StartAutomationTransaction: StartAutomationTransactionResolvers = {
  ...OwnerTransaction,
};
