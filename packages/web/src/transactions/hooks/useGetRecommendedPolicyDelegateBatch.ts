import { graphql } from "../../gql";
import { useLazyQuery } from "@apollo/client";

export function useGetLazyRecommendedPolicyDelegateBatch() {
  return useLazyQuery(RECOMMENDED_POLICY_DELEGATE_BATCH_DOC);
}

const RECOMMENDED_POLICY_DELEGATE_BATCH_DOC = graphql(`
  query RecommendedPolicyDelegateBatch($input: RecommendedDelegateBatchInput!) {
    recommendedPolicyDelegateBatch(input: $input) {
      policyRules {
        groupId
      }
      nextTransactionIndex
      approvalThreshold
    }
  }
`);
