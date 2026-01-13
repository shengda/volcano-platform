import { TransactionType } from "../../gql/generated/graphql";
import { useOrganization } from "../../organization";
import { SAFE_TRANSACTIONS_DOC } from "../../transactions/utils/getTransaction";
import { FetchPolicy, useQuery } from "@apollo/client";

export const useOrgTransactions = (props?: {
  safeId?: string;
  fetchPolicy?: FetchPolicy;
  transactionTypes?: TransactionType[];
}) => {
  const { orgId } = useOrganization();
  return useQuery(SAFE_TRANSACTIONS_DOC, {
    variables: {
      input: {
        organizationId: orgId ?? "",
        safeId: props?.safeId,
        transactionTypes: props?.transactionTypes,
      },
    },
    skip: !orgId,

    fetchPolicy: props?.fetchPolicy,
  });
};
