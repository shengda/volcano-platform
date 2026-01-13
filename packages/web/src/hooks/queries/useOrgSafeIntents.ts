import { SafeIntentStatus } from "../../gql/generated/graphql";
import { useOrganization } from "../../organization";
import { SAFE_INTENTS_DOC } from "../../transactions/utils/getSafeIntent";
import { FetchPolicy, useQuery } from "@apollo/client";

export const useOrgSafeIntents = (props?: {
  safeIds?: string[];
  actionStatuses?: SafeIntentStatus[];
  fetchPolicy?: FetchPolicy;
  pollInterval?: number;
}) => {
  const { orgId } = useOrganization();
  return useQuery(SAFE_INTENTS_DOC, {
    variables: {
      input: {
        actionStatuses: props?.actionStatuses,
        safeIds: props?.safeIds,
        organizationId: orgId ?? "",
      },
    },
    skip: !orgId,

    fetchPolicy: props?.fetchPolicy,
    pollInterval: props?.pollInterval,
  });
};
