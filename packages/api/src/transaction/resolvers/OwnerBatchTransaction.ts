import type { OwnerBatchTransactionResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const OwnerBatchTransaction: OwnerBatchTransactionResolvers = {
  ...OwnerTransaction,
};
