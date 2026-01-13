import { AutomationExecutionView } from "../../automations/AutomationExecutionView";
import { useGetIntentCompletedDetails } from "../../automations/utils/useGetAutomationExecutedDetails";
import { AutomationExecutionDetailsFragment } from "../../gql/generated/graphql";
import { FullSafeIntentFragment } from "../../gql/generated/graphql";
import { Card, Divider } from "../../ui";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { CopyButton } from "../../ui/components/CopyButton";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { formatDateV2, truncate } from "../../utils";
import { useGetAddressesAndNames } from "../../utils/addresses";
import { HypernativeCard } from "../components/HypernativeCard";
import { IntentStatusBadge } from "../components/IntentStatusBadge";
import { SafeIntentInformation } from "../components/SafeIntentInformation";
import { SafeIntentTimeline } from "../components/SafeIntentTimeline";
import { TransactionTypeBadge } from "../components/TransactionTypeBadge";
import { SAFE_INTENT_DOC } from "../utils/getSafeIntent";
import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";

const SafeIntentHeader = ({ intent }: { intent: FullSafeIntentFragment }) => {
  return (
    <Card className="flex items-center gap-sm">
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Safe name</p>
        <div className="flex flex-wrap gap-x-2">
          <p className="text-sm text-body">{intent.safe.name}</p>
          <div className="flex items-center gap-1">
            <p className="text-sm text-muted">
              {truncate(intent.safe.safeAddress)}
            </p>
            <CopyButton content={intent.safe.safeAddress} />
          </div>
        </div>
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Type</p>
        <TransactionTypeBadge size="lg" txTypename={intent.__typename} />
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Date Created</p>
        <p className="text-sm text-body">
          {formatDateV2(new Date(intent.createdAt))}{" "}
          <span className="text-muted">
            ({formatDateV2(new Date(intent.createdAt), "h:mm aa")})
          </span>
        </p>
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Threshold</p>
        <p className="text-sm text-body">
          <strong>{intent.signatures.length}</strong> out of{" "}
          <strong>{intent.signaturesRequired}</strong> owner(s)
        </p>
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Status</p>
        <IntentStatusBadge size="sm" status={intent.transactionStatus} />
      </div>
    </Card>
  );
};

export const SafeIntentView = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  if (!id) {
    throw new Error("No intent ID provided");
  }

  const {
    data,
    refetch,
    loading: isIntentLoading,
  } = useQuery(SAFE_INTENT_DOC, {
    variables: { id },
    pollInterval: 15000, // repoll so that status updates from db are shown promptly
  });

  const safeIntent: FullSafeIntentFragment | undefined = data?.safeIntent;

  const { executionDetails, loading: isExecutionDetailsLoading } =
    useGetIntentCompletedDetails({
      safeIntentHash: safeIntent?.safeIntentHash,
      chainId: safeIntent?.safe.chainId,
      forceSkip: safeIntent?.actionStatus !== "COMPLETE",
    });

  const { addressesAndNames, loading: isAddressesAndNamesLoading } =
    useGetAddressesAndNames();

  const loading =
    isIntentLoading || isAddressesAndNamesLoading || isExecutionDetailsLoading;

  const breadcrumbs = useMemo(() => {
    if (location.state?.prevPage !== "safe") {
      return [
        {
          link: "/transactions",
          title: "Transactions",
        },
        {
          link: `/safeintent/${id}`,
          title: "Transaction Details",
        },
      ];
    }

    return [
      {
        link: "/accounts",
        title: "Accounts",
      },
      {
        link: `/safeintent/${id}`,
        title: "Transaction Details",
      },
    ];
  }, [location.state?.prevPage, id]);

  return (
    <PageWrapper
      title=""
      loading={loading}
      loadingText="Loading transaction..."
      breadcrumbs={breadcrumbs}
    >
      <SafeIntentViewBody
        safeIntent={safeIntent}
        refetch={refetch}
        loading={loading}
        addressesAndNames={addressesAndNames}
        initialRemovalStats={executionDetails?.initialRemovalStats ?? undefined}
        twapExecutionStats={executionDetails?.twapExecutionStats ?? undefined}
      />
    </PageWrapper>
  );
};

export const SafeIntentViewBody = ({
  safeIntent,
  addressesAndNames,
  refetch,
  loading,
  initialRemovalStats,
  twapExecutionStats,
}: {
  loading: boolean;
  addressesAndNames: { address: string; name: string }[] | undefined;
  refetch: () => void;
  safeIntent: FullSafeIntentFragment | undefined;
  initialRemovalStats: AutomationExecutionDetailsFragment | undefined;
  twapExecutionStats: AutomationExecutionDetailsFragment[] | undefined;
}) => {
  if (loading) {
    return <CenteredSpinner />;
  }
  if (!safeIntent) {
    throw new Error("Transaction not found");
  }

  return (
    <>
      <SafeIntentHeader intent={safeIntent} />
      <div className="flex w-full flex-row gap-2 py-2">
        <div className="flex w-full flex-col gap-2">
          <SafeIntentInformation intent={safeIntent} refetch={refetch} />
          <HypernativeCard intent={safeIntent} refetch={refetch} />
        </div>
        <div className="flex w-full flex-col gap-1">
          <SafeIntentTimeline intent={safeIntent} />
          {initialRemovalStats && addressesAndNames && (
            <AutomationExecutionView
              txHash={undefined}
              addressesAndNames={addressesAndNames}
              chainId={safeIntent.safe.chainId}
              details={initialRemovalStats}
              loading={loading}
            />
          )}
          {addressesAndNames &&
            twapExecutionStats?.map((execution) => (
              <AutomationExecutionView
                txHash={undefined}
                addressesAndNames={addressesAndNames}
                chainId={safeIntent.safe.chainId}
                details={execution}
                loading={loading}
              />
            ))}
        </div>
      </div>
    </>
  );
};
