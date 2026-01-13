import { TransactionStatus } from "../gql/generated/graphql";
import { useDecodeSafeIntent } from "../hooks/useDecodeSafeIntent";
import { useDecodeStartAutomationTransaction } from "../hooks/useDecodeStartAutomationTransaction";
import { NULL_DECODED_DATA_STRUCT } from "../transactions/constants";
import { BUILT_TRANSACTION_DOC } from "../transactions/utils/getTransaction";
import { Alert } from "../ui";
import { AlertVariants } from "../ui/components/Alert.types";
import { CenteredSpinner } from "../ui/components/CenteredSpinner";
import { PageWrapper } from "../ui/components/PageWrapper";
import { useQueryParams } from "../utils/hooks/useQueryParams";
import {
  ViewOnlyTransactionBuilderProps,
  TransactionBuilderBody,
} from "./TransactionBuilder";
import { useGetAutomationName } from "./hooks/useGetAutomationName";
import { AutomateHypernativeSettings } from "./transaction-builder/ScheduleEditor";
import { triggerToSchedule } from "./utils/automation";
import { useQuery } from "@apollo/client";
import { StaticIntentSafeIntentSchema } from "@fountain/protocol-sdk";
import { useParams } from "react-router-dom";
import { useAccount } from "wagmi";

export const TransactionBuilderView = () => {
  const { id } = useParams();
  if (!id) {
    throw new Error("No id found");
  }
  const { isConnected } = useAccount();
  const params = useQueryParams();
  const isEdit = params.get("edit") === "true";

  const { data: transactionDataWrapper, loading: loadingTransaction } =
    useQuery(BUILT_TRANSACTION_DOC, {
      variables: { id },
    });
  const tx = transactionDataWrapper?.builtTransaction;

  // only true if isLoading is false
  const isDefinitelyAutomation =
    tx?.__typename === "StartAutomationTransaction";
  const isDefinitelyIntent = tx?.__typename === "SafeIntent";

  const parsedIntent = isDefinitelyIntent
    ? {
        ...tx,
        txData: StaticIntentSafeIntentSchema.parse(JSON.parse(tx.safeIntent)),
      }
    : undefined;

  const alreadyExecuted =
    isDefinitelyAutomation && tx?.status === TransactionStatus.Executed;

  const calldata =
    (isDefinitelyAutomation ? tx?.txData.data : parsedIntent?.txData.data) ??
    "";
  const chainId = tx?.safe.chainId ?? "";
  const safeId = tx?.safe.safeId;

  const { data: decodedStartAutomationData, loading: loadingAutomationDecode } =
    useDecodeStartAutomationTransaction({ chainId, calldata, skip: !tx });

  const { data: decodedIntentData, loading: loadingIntentDecode } =
    useDecodeSafeIntent({ chainId, calldata, skip: !tx || !isConnected });

  const { data: automationNameData, loading: loadingAutomationName } =
    useGetAutomationName(isDefinitelyAutomation ? id : undefined);

  const automationName = isDefinitelyAutomation
    ? automationNameData?.getAutomationTransaction?.name
    : parsedIntent?.name;

  const loading =
    loadingTransaction ||
    loadingAutomationDecode ||
    loadingIntentDecode ||
    loadingAutomationName;

  const decodedData =
    decodedStartAutomationData === NULL_DECODED_DATA_STRUCT
      ? decodedIntentData
      : decodedStartAutomationData;

  const approvers = decodedData?.approvers?.approvers;
  const tasks = decodedData?.tasks?.tasks;
  const triggers = decodedData?.triggers?.triggers;
  const schedule = decodedData?.schedule?.schedule;
  const maxExecutions = decodedData?.maxExecutions;
  const deadline = decodedData?.deadline;

  const scheduleFromTrigger = schedule
    ? triggerToSchedule({ trigger: schedule, deadline, maxExecutions })
    : decodedIntentData?.tasks.tasks
      ? ({ type: "hypernative" } as AutomateHypernativeSettings)
      : undefined;

  const breadcrumbs = [
    {
      link: "/accounts",
      title: "Accounts",
    },
    {
      link: `/account/${tx?.safe.safeId}`,
      title: tx?.safe.name ?? "Safe",
    },
    {
      link: `/${isDefinitelyAutomation ? "transaction" : "safeintent"}/${id}`,
      title: "Details",
    },
    {
      link: `/builder/${id}`,
      title: "Flow Builder",
    },
  ];

  return (
    <PageWrapper
      title=""
      loading={loading}
      loadingText="Loading..."
      breadcrumbs={breadcrumbs}
    >
      {/* temporary fix - useDecodeSafeIntent requires a wallet to be connected. Ideally route that logic through the backend */}
      {!isConnected && !isDefinitelyAutomation && !loadingTransaction ? (
        <div className="flex h-screen flex-col items-center justify-center">
          <div className="flex items-center justify-center">
            <Alert
              variant={AlertVariants.INFO}
              title="Please connect your wallet"
              desc={"Please connect your wallet to view details"}
            />
          </div>
        </div>
      ) : (
        <TransactionBuilderViewBody
          loading={!!loading}
          _safeId={safeId}
          _triggersTree={triggers || undefined}
          _tasks={tasks || undefined}
          _schedule={scheduleFromTrigger}
          _approvers={approvers || undefined}
          _automationName={automationName ?? undefined}
          alreadyExecuted={alreadyExecuted}
          isEdit={isEdit}
        />
      )}
    </PageWrapper>
  );
};

const TransactionBuilderViewBody = ({
  loading,
  _safeId,
  _triggersTree,
  _tasks,
  _schedule,
  _approvers,
  _automationName,
  alreadyExecuted,
  isEdit,
}: Partial<ViewOnlyTransactionBuilderProps> & {
  loading: boolean;
  isEdit: boolean;
}) => {
  if (loading) {
    return <CenteredSpinner />;
  }

  if (!_tasks || !_safeId) {
    throw new Error("Invalid transaction data");
  }

  return (
    <TransactionBuilderBody
      isViewOnly={!isEdit}
      props={{
        _safeId,
        _triggersTree,
        _tasks,
        _schedule,
        _approvers,
        _automationName,
        alreadyExecuted: !!alreadyExecuted,
      }}
    />
  );
};
