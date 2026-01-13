import { TransactionStatus } from "../../gql/generated/graphql";

export const checkIfIsHistoryTx = (status: TransactionStatus) => {
  return (
    status === TransactionStatus.Executed ||
    status === TransactionStatus.Replaced ||
    status === TransactionStatus.Failed ||
    status === TransactionStatus.Rejected
  );
};
