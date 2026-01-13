import { graphql } from "../../gql";
import { useQuery } from "@apollo/client";
import { NULL_ADDRESS } from "@fountain/protocol-sdk";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export function useGetRecommendedPolicyDelegateTransfer(
  amount: bigint | undefined,
  contractAddress: Address | undefined,
  delegateAddress: Address | undefined,
  safeId: string | undefined,
  toAddress: Address | undefined,
  userSafeRoles: UserSafeRoleType[],
) {
  const { data, ...rest } = useQuery(RECOMMENDED_POLICY_DELEGATE_TRANSFER_DOC, {
    variables: {
      input: {
        // Fallback values are just for type safety. If they are undefined, the query will be skipped.
        amount: amount ?? BigInt(0),
        contractAddress: contractAddress ?? NULL_ADDRESS,
        delegateAddress: delegateAddress ?? NULL_ADDRESS,
        safeId: safeId ?? "",
        toAddress: toAddress ?? NULL_ADDRESS,
      },
    },
    skip:
      !amount ||
      !contractAddress ||
      !delegateAddress ||
      !safeId ||
      !toAddress ||
      !userSafeRoles.includes("delegate"),
  });

  return {
    recommendedPolicy: data?.recommendedPolicyDelegateTransfer,
    ...rest,
  };
}

const RECOMMENDED_POLICY_DELEGATE_TRANSFER_DOC = graphql(`
  query RecommendedPolicyDelegateTransfer(
    $input: CreateDelegateTransferInput!
  ) {
    recommendedPolicyDelegateTransfer(input: $input) {
      policyRules {
        groupId
      }
      nextTransactionIndex
      approvalThreshold
    }
  }
`);
