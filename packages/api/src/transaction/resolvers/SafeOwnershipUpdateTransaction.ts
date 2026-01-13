import type { SafeOwnershipUpdateTransactionResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const SafeOwnershipUpdateTransaction: SafeOwnershipUpdateTransactionResolvers =
  {
    ...OwnerTransaction,
  };
