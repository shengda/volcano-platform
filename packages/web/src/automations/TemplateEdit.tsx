import { useTemplate } from "../hooks/queries/useTemplate";
import { useDecodeStartAutomationTransaction } from "../hooks/useDecodeStartAutomationTransaction";
import { CenteredSpinner } from "../ui/components/CenteredSpinner";
import { PageWrapper } from "../ui/components/PageWrapper";
import {
  ViewOnlyTransactionBuilderProps,
  TransactionBuilderBody,
} from "./TransactionBuilder";
import { triggerToSchedule } from "./utils/automation";
import { useParams } from "react-router-dom";

export const TemplateEdit = () => {
  const { templateId } = useParams();

  const { data, loading: loadingTemplate } = useTemplate(
    templateId ? { templateId } : undefined,
  );

  const template = data?.template;

  const { data: decodeData, loading: loadingDecode } =
    useDecodeStartAutomationTransaction(
      template
        ? {
            chainId: template.chainId,
            calldata: template.data,
            skip: false,
          }
        : {
            chainId: undefined,
            calldata: undefined,
            skip: true,
          },
    );
  const {
    approvers: { approvers },
    tasks: { tasks },
    triggers: { triggers },
    schedule: { schedule },
    maxExecutions,
    deadline,
  } = decodeData;

  const loading = loadingTemplate || loadingDecode;

  const scheduleFromTrigger = schedule
    ? triggerToSchedule({ trigger: schedule, deadline, maxExecutions })
    : undefined;

  // if start time of template is in the past, load time trigger as "Start Now"
  if (
    scheduleFromTrigger?.startTimeInMs &&
    scheduleFromTrigger.startTimeInMs < new Date().getTime()
  ) {
    scheduleFromTrigger.startTimeInMs = undefined;
  }

  const breadcrumbs = [
    {
      link: "/accounts",
      title: "Accounts",
    },
    {
      link: "/templates",
      title: "Templates",
    },
    {
      link: `/templatebuilder/${templateId}`,
      title: "Create Automation from Template",
    },
  ];

  return (
    <PageWrapper
      title=""
      loading={loading}
      loadingText="Loading..."
      breadcrumbs={breadcrumbs}
    >
      <TemplateEditBody
        loading={loading}
        _triggersTree={triggers || undefined}
        _tasks={tasks || undefined}
        _schedule={scheduleFromTrigger}
        _approvers={approvers || undefined}
        _automationName={template?.name}
        isEdit={true}
      />
    </PageWrapper>
  );
};

const TemplateEditBody = ({
  loading,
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

  if (!_tasks) {
    throw new Error("Invalid transaction data");
  }

  return (
    <TransactionBuilderBody
      isViewOnly={!isEdit}
      isTemplate={true}
      props={{
        _safeId: undefined,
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
