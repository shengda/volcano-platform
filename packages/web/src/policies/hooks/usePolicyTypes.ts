import { graphql } from "../../gql";
import { useQuery } from "@apollo/client";

type Props = {
  safeId?: string;
  groupId?: string;
};

export function usePolicyTypes({ safeId, groupId }: Props) {
  const query = useQuery(POLICY_TYPES_DOC, {
    variables: {
      input: {
        safeId: safeId!.toString(),
        groupId: groupId!,
      },
    },
    skip: !safeId || !groupId,
  });

  return {
    ...query,
    policyTypes: query?.data?.policyTypes,
  };
}

const POLICY_TYPES_DOC = graphql(`
  query PolicyTypes($input: PolicyTypesInput!) {
    policyTypes(input: $input)
  }
`);
