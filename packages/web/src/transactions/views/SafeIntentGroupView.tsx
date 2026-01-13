import { GetSafeIntentGroupQuery } from "../../gql/generated/graphql";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { HypernativeCard } from "../components/HypernativeCard";
import { SafeIntentInformation } from "../components/SafeIntentInformation";
import { SafeIntentTimeline } from "../components/SafeIntentTimeline";
import { SAFE_INTENT_GROUP_DOC } from "../utils/getSafeIntent";
import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";

export type SafeIntentGroupResult = GetSafeIntentGroupQuery["safeIntentGroup"];
export const SafeIntentGroupView = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  if (!id) {
    throw new Error("No intent ID provided");
  }

  const { data, refetch, loading } = useQuery(SAFE_INTENT_GROUP_DOC, {
    variables: { id },
  });

  const safeIntentGroup: SafeIntentGroupResult | undefined =
    data?.safeIntentGroup;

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
      <SafeIntentGroupViewBody
        safeIntentGroup={safeIntentGroup}
        refetch={refetch}
        loading={loading}
      />
    </PageWrapper>
  );
};

export const SafeIntentGroupViewBody = ({
  safeIntentGroup,
  refetch,
  loading,
}: {
  loading: boolean;
  refetch: () => void;
  safeIntentGroup: SafeIntentGroupResult | undefined;
}) => {
  if (loading) {
    return <CenteredSpinner />;
  }
  if (!safeIntentGroup) {
    throw new Error("Transaction not found");
  }

  const intents = [...safeIntentGroup.safeIntents].sort((a, b) =>
    (a.name ?? "").localeCompare(b.name ?? ""),
  );

  return (
    <>
      {intents.map((intent) => {
        return (
          <>
            <div className="mt-md flex w-full flex-row gap-2 py-2">
              <div className="flex flex-col gap-2 xl:w-1/2">
                <SafeIntentInformation intent={intent} refetch={refetch} />
                <HypernativeCard intent={intent} refetch={refetch} />
              </div>
              <div className="xl:w-1/2">
                <SafeIntentTimeline intent={intent} />
              </div>
            </div>
          </>
        );
      })}
    </>
  );
};
