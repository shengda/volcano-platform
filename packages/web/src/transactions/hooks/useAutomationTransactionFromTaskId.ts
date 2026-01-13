import { graphql } from "../../gql";
import { AutomationTxType } from "../../gql/generated/graphql";
import { useQuery } from "@apollo/client";

type Props = {
  taskId: `0x${string}` | undefined;
  type: AutomationTxType;
};

export const useAutomationTransactionFromTaskId = ({ taskId, type }: Props) => {
  return useQuery(AUTOMATION_TRANSACTION_DOC, {
    skip: !taskId,
    variables: {
      taskId: taskId!,
      type,
    },
  });
};

export const AUTOMATION_TRANSACTION_DOC = graphql(`
  query AutomationTransaction($taskId: String!, $type: AutomationTxType!) {
    getAutomationTransaction(input: { taskId: $taskId, type: $type }) {
      transactionId
    }
  }
`);
