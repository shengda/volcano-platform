import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client";

type Props = {
  taskId: string | undefined;
  chainId: number | undefined;
};

const GET_GELATO_CHECKS = gql`
  query GetGelatoChecks($taskId: TransactionHash!, $chainId: ChainId!) {
    getGelatoChecks(input: { taskId: $taskId, chainId: $chainId }) {
      eventName
      taskId
      canExec
      errorMessage
      blockTimestamp
      automationManagerAddress
    }
  }
`;

export const useGelatoChecks = (props: Props | undefined) => {
  const { taskId, chainId } = props ?? {};
  const { data, ...rest } = useQuery(GET_GELATO_CHECKS, {
    variables: {
      taskId,
      chainId,
    },
    skip: !taskId || chainId === undefined,
    pollInterval: 60 * 1000, // every minute
  });

  return { gelatoChecks: data?.getGelatoChecks, ...rest };
};
