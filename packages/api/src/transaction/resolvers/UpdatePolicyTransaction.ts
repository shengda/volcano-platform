import type { UpdatePolicyTransactionResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const UpdatePolicyTransaction: UpdatePolicyTransactionResolvers = {
  ...OwnerTransaction,
};
