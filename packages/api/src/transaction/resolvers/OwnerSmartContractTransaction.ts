import type { OwnerSmartContractTransactionResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const OwnerSmartContractTransaction: OwnerSmartContractTransactionResolvers =
  {
    ...OwnerTransaction,
  };
