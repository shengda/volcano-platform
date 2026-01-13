import {
  GetTransactionQuery,
  SignerClassification,
} from "../../gql/generated/graphql";
import { Card, Divider } from "../../ui";
import { CopyButton } from "../../ui/components/CopyButton";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { formatDateV2, truncate } from "../../utils";
import { TransactionInformation } from "../components/TransactionInformation";
import { TransactionStatusBadge } from "../components/TransactionStatusBadge";
import { TransactionTimeline } from "../components/TransactionTimeline";
import { TransactionTypeBadge } from "../components/TransactionTypeBadge";
import { TRANSACTION_DOC } from "../utils/getTransaction";
import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";

//
// #region TransactionHeader
//

const TransactionHeader = ({ tx }: { tx: TransactionViewQuery }) => {
  return (
    <Card className="flex items-center gap-sm">
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Safe name</p>
        <div className="flex flex-wrap gap-x-2">
          <p className="text-sm text-body">{tx.safe.name}</p>
          <div className="flex items-center gap-1">
            <p className="text-sm text-muted">
              {truncate(tx.safe.safeAddress)}
            </p>
            <CopyButton content={tx.safe.safeAddress} />
          </div>
        </div>
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Type</p>
        <TransactionTypeBadge
          size="lg"
          txTypename={tx.__typename}
          automationType={
            tx.__typename === "StartAutomationTransaction" ? tx.type : undefined
          }
        />
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Date Created</p>
        <p className="text-sm text-body">
          {formatDateV2(new Date(tx.createdAt))}{" "}
          <span className="text-muted">
            ({formatDateV2(new Date(tx.createdAt), "h:mm aa")})
          </span>
        </p>
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Threshold</p>
        <p className="text-sm text-body">
          <strong>
            {
              tx.confirmationDetails.confirmations.filter(
                (c) => c.signerClassification === SignerClassification.Owner,
              ).length
            }
          </strong>{" "}
          out of <strong>{tx.confirmationDetails.confirmationsRequired}</strong>{" "}
          owner(s)
        </p>
      </div>
      <Divider variant="vertical" className="mx-3 h-10" />
      <div className="py-xs">
        <p className="mb-3xs text-xs font-medium text-muted">Status</p>
        <TransactionStatusBadge size="sm" transaction={tx} />
      </div>
    </Card>
  );
};

//
// #endregion TransactionHeader
// #region TransactionView
//

export type TransactionViewQuery = GetTransactionQuery["transaction"];
export const TransactionView = () => {
  const location = useLocation();
  const { id: transactionId } = useParams<{ id: string }>();

  const { data, loading } = useQuery(TRANSACTION_DOC, {
    variables: { transactionId: transactionId ?? "" },
    skip: !transactionId,
  });

  const breadcrumbs = useMemo(() => {
    if (location.state?.prevPage !== "safe") {
      return [
        {
          link: "/transactions",
          title: "Transactions",
        },
        {
          link: `/transaction/${transactionId}`,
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
        link: `/account/${data?.transaction.safe.safeId}`,
        title: data?.transaction.safe.name ?? "Safe",
      },
      {
        link: `/transaction/${transactionId}`,
        title: "Transaction Details",
      },
    ];
  }, [
    location.state?.prevPage,
    data?.transaction.safe.safeId,
    data?.transaction.safe.name,
    transactionId,
  ]);

  return (
    <PageWrapper
      title=""
      loading={loading}
      loadingText="Loading transaction..."
      breadcrumbs={breadcrumbs}
    >
      {data?.transaction && (
        <>
          <TransactionHeader tx={data.transaction} />

          <div className="mt-md flex w-full flex-col gap-2 py-2 xl:flex-row">
            <div className="xl:w-1/2">
              <TransactionInformation tx={data.transaction} />
            </div>
            <div className="xl:w-1/2">
              <TransactionTimeline tx={data.transaction} />
            </div>
          </div>
        </>
      )}
    </PageWrapper>
  );
};

//
// #endregion TransactionView
//
