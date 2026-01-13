import { graphql } from "../../gql";
import { useQuery } from "@apollo/client";
import { NULL_ADDRESS } from "@fountain/protocol-sdk";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export function useGetRecommendedPolicyDelegateSmartContractTransaction(
  contractAddress: Address | undefined,
  delegateAddress: Address | undefined,
  safeId: string | undefined,
  value: bigint | undefined,
  functionData: `0x${string}` | undefined,
  userSafeRoles: UserSafeRoleType[],
) {
  const { data, ...rest } = useQuery(
    RECOMMENDED_POLICY_DELEGATE_SMART_CONTRACT_TX_DOC,
    {
      variables: {
        input: {
          // Fallback values are just for type safety. If they are undefined (except for value), the query will be skipped.
          // If value is undefined, it will be set to 0 and the query will still be executed to extract allowed function signatures.
          safeId: safeId ?? "",
          delegateAddress: delegateAddress ?? NULL_ADDRESS,
          to: contractAddress ?? NULL_ADDRESS,
          data: functionData ?? NULL_ADDRESS,
          value: value ?? BigInt(0),
        },
      },
      skip:
        !contractAddress ||
        !delegateAddress ||
        !safeId ||
        !functionData ||
        !userSafeRoles.includes("delegate"),
    },
  );

  return {
    recommendedPolicy: data?.recommendedPolicyDelegateSmartContractTransaction,
    ...rest,
  };
}

const RECOMMENDED_POLICY_DELEGATE_SMART_CONTRACT_TX_DOC = graphql(`
  query RecommendedPolicyDelegateSmartContractTransaction(
    $input: RecommendedDelegateSmartContractTxInput!
  ) {
    recommendedPolicyDelegateSmartContractTransaction(input: $input) {
      policyRules {
        groupId
        allowlistPolicies {
          policyHash
          functionAccesses {
            sig
          }
        }
      }
      nextTransactionIndex
      approvalThreshold
    }
  }
`);
