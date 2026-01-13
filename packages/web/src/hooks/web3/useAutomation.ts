import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client";

type Props = {
  automationManagerAddress?: `0x${string}`;
  safeAddress?: `0x${string}`;
  automationNonce?: bigint;
  chainId?: number;
};

const GET_AUTOMATION_DOC = gql`
  query GetAutomation(
    $automationManagerAddress: Address!
    $safeAddress: Address!
    $automationNonce: BigInt!
    $chainId: ChainId!
  ) {
    automation(
      input: {
        automationManagerAddress: $automationManagerAddress
        safeAddress: $safeAddress
        automationNonce: $automationNonce
        chainId: $chainId
      }
    ) {
      status
    }
  }
`;

export const useAutomation = (props: Props | undefined) => {
  const { automationManagerAddress, safeAddress, automationNonce, chainId } =
    props ?? {};
  return useQuery(GET_AUTOMATION_DOC, {
    variables: {
      automationManagerAddress,
      safeAddress,
      automationNonce,
      chainId,
    },
    skip:
      !automationManagerAddress ||
      !safeAddress ||
      automationNonce === undefined ||
      chainId === undefined,
    fetchPolicy: "network-only", // this is because the status gets out of date otherwise
  });
};
