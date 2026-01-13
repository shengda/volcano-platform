import { useGetAutomations } from "../../automations/hooks/useGetAutomations";
import { IncludedAutomationState } from "../../automations/types";
import { organizeSafesByChainId } from "../../automations/utils/organizeSafesByChainId";
import { graphql } from "../../gql";
import {
  AutomationTxType,
  OrgAutomationTransactionsQuery,
  TransactionType,
} from "../../gql/generated/graphql";
import { SafeCompact } from "../../safes/hooks/useSafeCompact";
import { useQuery as useGraphQLQuery } from "@apollo/client";
import { AutomationEventEnriched } from "@fountain/protocol-sdk/src/indexing/automations/types";
import { useMemo } from "react";
import { useParams } from "react-router-dom";

const ORG_AUTOMATION_TRANSACTIONS_DOC = graphql(`
  query OrgAutomationTransactions($input: TransactionsInput!) {
    __typename
    transactions(input: $input) {
      ... on StartAutomationTransaction {
        __typename
        transactionId
        taskId
        name
        safeInfo: safe {
          safeId
          safeAddress
          chainId
        }
      }
      # for some reason RejectTransaction must be included in the query
      # otherwise there will be a keyFields error
      ... on RejectTransaction {
        __typename
        transactionId
      }
      ... on OwnerTransfer {
        __typename
        transactionId
      }
    }
  }
`);

export type AutomationData =
  OrgAutomationTransactionsQuery["transactions"][number] & {
    __typename: "StartAutomationTransaction";
  } & AutomationEventEnriched & { eventName: "AutomationCreated" };

export type AutomationEventWithTypename = AutomationEventEnriched & {
  __typename: "AutomationEvent";
} & { eventName: "AutomationCreated" } & { name?: undefined };

export type UnifiedAutomationData =
  | AutomationData
  | AutomationEventWithTypename;

/**
 * Unifies automation created logs from subgraph with automation created transactions in database
 * @param safe - Optional safe parameter to filter automations by safe
 */
export const useGetUnifiedOrgAutomations = ({
  safe,
  includedState,
}: {
  safe?: SafeCompact;
  includedState?: IncludedAutomationState;
}) => {
  const { orgId } = useParams();

  const {
    data: automationTransactionsData,
    loading: isLoadingAutomationTransactions,
  } = useGraphQLQuery(ORG_AUTOMATION_TRANSACTIONS_DOC, {
    variables: {
      input: {
        organizationId: orgId ?? "",
        safeId: safe?.safeId,
        transactionTypes: [TransactionType.StartAutomationTransaction],
        automationTxTypes: [AutomationTxType.Start],
      },
    },
    skip: !orgId,
  });

  // type guard
  const dbTransactions = automationTransactionsData?.transactions.filter(
    (transaction) => transaction.__typename === "StartAutomationTransaction",
  ) as AutomationData[];

  const safes = dbTransactions
    ? dbTransactions.map((transaction) => transaction.safeInfo)
    : undefined;
  const uniqueSafes = safes?.length ? Array.from(new Set(safes)) : undefined;
  const chainIdsAndSafeAddresses = uniqueSafes?.length
    ? organizeSafesByChainId(uniqueSafes)
    : undefined;

  const {
    data: automationCreatedLogsData,
    isLoading: isLoadingAutomationCreatedLogs,
  } = useGetAutomations(chainIdsAndSafeAddresses, includedState);

  const loading =
    isLoadingAutomationTransactions || isLoadingAutomationCreatedLogs;

  const unifiedAutomationData = useMemo(():
    | UnifiedAutomationData[]
    | undefined => {
    if (loading) {
      return undefined;
    }
    if (!automationCreatedLogsData?.length) {
      return [];
    }

    if (!dbTransactions?.length) {
      return automationCreatedLogsData.map((log) => ({
        ...log,
        __typename: "AutomationEvent" as const,
      }));
    }

    // map automation data for constant time lookup
    const dbDataMap = new Map<string, AutomationData>();
    dbTransactions.forEach((transaction) => {
      dbDataMap.set(transaction.taskId, transaction);
    });

    // merge automation data in sql-like left join
    return automationCreatedLogsData.map((log): UnifiedAutomationData => {
      const dbData = dbDataMap.get(log.taskId);
      if (dbData) {
        return {
          ...log,
          ...dbData,
        };
      } else {
        return {
          ...log,
          __typename: "AutomationEvent" as const,
        };
      }
    });
  }, [automationCreatedLogsData, dbTransactions, loading]);

  return {
    data: unifiedAutomationData,
    loading,
  };
};
