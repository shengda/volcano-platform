import type { RejectTransactionResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const RejectTransaction: RejectTransactionResolvers = {
  ...OwnerTransaction,
};
