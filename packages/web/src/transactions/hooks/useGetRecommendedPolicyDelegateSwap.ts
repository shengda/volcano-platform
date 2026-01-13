import { graphql } from "../../gql";
import { useQuery, useLazyQuery } from "@apollo/client";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

type Props = {
  delegateAddress: Address | undefined;
  safeId: string | undefined;
  sellToken: Address | undefined;
  buyToken: Address | undefined;
  sellAmount: bigint | undefined;
  buyAmount: bigint | undefined;
  userSafeRoles: UserSafeRoleType[];
  forceSkip?: boolean;
};

const checkSkip = (props: Props) => {
  return (
    !props.delegateAddress ||
    !props.safeId ||
    !props.sellToken ||
    !props.buyToken ||
    !props.sellAmount ||
    !props.buyAmount ||
    !props.userSafeRoles.includes("delegate")
  );
};

const getVariables = (props: Props) => {
  return {
    input: {
      safeId: props.safeId!,
      delegateAddress: props.delegateAddress!,
      sellToken: props.sellToken!,
      buyToken: props.buyToken!,
      sellAmount: props.sellAmount!,
      buyAmount: props.buyAmount!,
    },
  };
};

export function useGetRecommendedPolicyDelegateSwap(props: Props) {
  const skip = props.forceSkip || checkSkip(props);

  const { data, ...rest } = useQuery(RECOMMENDED_POLICY_DELEGATE_SWAP_DOC, {
    variables: getVariables(props),
    skip,
  });

  return {
    recommendedPolicy: data?.recommendedPolicyDelegateSwap,
    skip,
    ...rest,
  };
}

export function useGetLazyRecommendedPolicyDelegateSwap(
  props: Props | undefined,
) {
  return useLazyQuery(RECOMMENDED_POLICY_DELEGATE_SWAP_DOC, {
    variables: props ? getVariables(props) : undefined,
  });
}

const RECOMMENDED_POLICY_DELEGATE_SWAP_DOC = graphql(`
  query RecommendedPolicyDelegateSwap($input: RecommendedDelegateSwapInput!) {
    recommendedPolicyDelegateSwap(input: $input) {
      policyRules {
        groupId
      }
      nextTransactionIndex
      approvalThreshold
    }
  }
`);
