import { DelegateTransactionType } from "../../gql/generated/graphql";
import { TransactionViewQuery } from "../views/TransactionView";

type DelegateTransaction = Extract<
  TransactionViewQuery,
  {
    __typename: keyof typeof DelegateTransactionType;
  }
>;

export const isDelegateTransaction = (
  tx: TransactionViewQuery,
): tx is DelegateTransaction => {
  const delegateTxTypes: TransactionViewQuery["__typename"][] = Object.values(
    DelegateTransactionType,
  );
  return delegateTxTypes.includes(tx.__typename);
};
