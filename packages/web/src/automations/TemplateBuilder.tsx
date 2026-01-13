import { Button } from "../components/ui/Button";
import { CustomAbi, CreateTemplateInput } from "../gql/generated/graphql";
import { useInvalidateQueries } from "../hooks/queries/useInvalidateQueries";
import { useNavigateOrg } from "../organization";
import { useCreateCustomAbi } from "../transactions/hooks/useCreateCustomAbi";
import { useCreateTemplate } from "../transactions/hooks/useCreateTemplate";
import { NetworkSelect } from "../ui/components/NetworkSelect";
import { PageWrapper } from "../ui/components/PageWrapper";
import { Tooltip } from "../ui/components/Tooltip";
import { AddressType } from "../utils/addresses";
import { NameEditor } from "./transaction-builder/NameEditor";
import {
  ScheduleSettings,
  ScheduleEditor,
} from "./transaction-builder/ScheduleEditor";
import { SignOff } from "./transaction-builder/SignOff";
import {
  DEFAULT_AUTOMATION_SCHEDULE,
  EMPTY_TRANSFER_TASK,
} from "./transaction-builder/defaults";
import { TasksEditor } from "./transaction-builder/tasks-editor";
import { TransactionBuilderTask } from "./transaction-builder/tasks-editor/tasks.types";
import { TriggersEditor } from "./transaction-builder/triggers-editor";
import { TriggersEditorUINode } from "./transaction-builder/triggers-editor/triggers.types";
import { CreateAutomationRequest } from "./types";
import { getFlattenedTriggersTree, getTriggersAreSelected } from "./utils";
import { hasOffchainTask } from "./utils/automation";
import {
  createOffchainAutomationRequest,
  createOnchainAutomationRequest,
} from "./utils/automation";
import { isReadyToCompileTxBuilderRequest } from "./utils/taskEncoders";
import { getContractAddress } from "@fountain/protocol-sdk";
import {
  CREATE_AUTOMATION_TAG,
  CREATE_OFFCHAIN_AUTOMATION_TAG,
  encodeAutomationManagerAction,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { OperationType } from "ethers-multisend";
import { useCallback, useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAccount } from "wagmi";

export const TemplateBuilder = () => {
  const { createTemplate } = useCreateTemplate();
  const { orgId } = useParams();
  const { chainId: connectedChainId } = useAccount();
  const [createAbi] = useCreateCustomAbi();
  const { invalidateCustomAbis } = useInvalidateQueries();
  const navigate = useNavigateOrg();

  const [schedule, setSchedule] = useState<ScheduleSettings>(
    DEFAULT_AUTOMATION_SCHEDULE,
  );
  const [triggersTree, setTriggersTree] = useState<
    TriggersEditorUINode | undefined
  >();
  const [tasks, setTasks] = useState<TransactionBuilderTask[]>([
    EMPTY_TRANSFER_TASK,
  ]);
  const [approvers, setApprovers] = useState<AddressType[]>([]);
  const [chainId, setChainId] = useState<ChainId>(
    connectedChainId
      ? ChainId.ofInt(BigInt(connectedChainId)) ?? ChainId.ETH_MAINNET
      : ChainId.ETH_MAINNET,
  );
  // IDs of tasks that are being edited
  const [editingTasks, setEditingTasks] = useState<string[]>([]);
  const [newCustomAbis, setNewCustomAbis] = useState<
    Record<Address, CustomAbi>
  >({});
  const [templateName, setTemplateName] = useState<string>("");

  const triggersTreeFlatten = getFlattenedTriggersTree({
    schedule,
    triggersTree,
    chainId,
    safeAddress: undefined,
    tasks,
  });
  const triggersAreSelected = getTriggersAreSelected({
    schedule,
    triggersTree,
  });

  const { error: requestError } = isReadyToCompileTxBuilderRequest({
    noTriggersSelected: !triggersAreSelected,
    chainId,
    tasks,
    schedule,
    name: templateName,
    isTemplate: true,
  });

  const handleSubmit = useCallback(async () => {
    if (!orgId) throw new Error("Organization ID is required");

    let automationRequest: CreateAutomationRequest;

    if (schedule.type === "instant") {
      throw new Error("Instant templates are not supported yet");
    }

    if (schedule.type === "hypernative") {
      throw new Error("Templates with intents are not supported yet");
    }

    if (
      triggersTreeFlatten.type === "offchain" ||
      (triggersTreeFlatten.type === "none" && hasOffchainTask(tasks))
    ) {
      automationRequest = {
        type: "offchain",
        data: await createOffchainAutomationRequest({
          chainId,
          resolvers: triggersTreeFlatten.nodes,
          tasks,
          schedule,
          approvers,
        }),
      };
    } else {
      automationRequest = {
        type: "onchain",
        data: await createOnchainAutomationRequest({
          chainId,
          resolvers: triggersTreeFlatten.nodes,
          tasks,
          schedule,
          approvers,
        }),
      };
    }

    const transaction =
      automationRequest.type === "onchain"
        ? {
            to: getContractAddress(chainId, "automationManager"),
            value: "0",
            data: encodeAutomationManagerAction({
              type: CREATE_AUTOMATION_TAG,
              request: automationRequest.data,
            }),
            operation: OperationType.Call,
          }
        : {
            to: getContractAddress(chainId, "automationManager"),
            value: "0",
            data: encodeAutomationManagerAction({
              type: CREATE_OFFCHAIN_AUTOMATION_TAG,
              request: automationRequest.data,
            }),
            operation: OperationType.Call,
          };

    const input: CreateTemplateInput = {
      chainId,
      to: transaction.to,
      value: transaction.value,
      data: transaction.data,
      operation: transaction.operation,
      organizationId: orgId,
      name: templateName,
    };
    const res = await createTemplate({
      variables: { input },
    });

    // Save new custom abis
    for (const [, newAbi] of Object.entries(newCustomAbis)) {
      await createAbi({
        variables: {
          input: {
            ...newAbi,
            organizationId: orgId,
          },
        },
      });
    }

    invalidateCustomAbis();

    if (res.data?.createTemplate) {
      toast.success("Template created successfully");
      navigate("/templates");
      return;
    }
    toast.error(
      res.errors?.[0]?.message ?? "Unknown error, this is likely a bug.",
    );
    return;
  }, [
    chainId,
    triggersTreeFlatten,
    tasks,
    schedule,
    approvers,
    invalidateCustomAbis,
    newCustomAbis,
    createAbi,
    createTemplate,
    orgId,
    templateName,
    navigate,
  ]);

  return (
    <PageWrapper title="Template Builder">
      <DndProvider backend={HTML5Backend}>
        {/* im fairly certain we're not using this form at all,
        but ill leave it here for the likely case we start using a form later */}
        <form
          className="flex w-full justify-center"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <div className="flex w-full flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-1/2">
            <div className="flex  w-full flex-col gap-2 rounded-xl bg-white p-5">
              <h4 className="font-semibold text-headings">Network</h4>
              <NetworkSelect
                value={chainId}
                onValueChange={(c) => {
                  if (!c) return;
                  setChainId(c);
                }}
              />
            </div>
            {/* Tasks selection */}
            <TasksEditor
              tasks={tasks}
              chainId={chainId}
              onChange={setTasks}
              newCustomAbis={newCustomAbis}
              editingTasks={editingTasks}
              setNewCustomAbis={setNewCustomAbis}
              setEditingTasks={setEditingTasks}
              isAutomation={schedule.type === "automation"}
              isTemplate
            />

            {/* Time selection */}
            <ScheduleEditor
              schedule={schedule}
              onChangeSchedule={setSchedule}
              isTemplate
            />

            <NameEditor
              name={templateName}
              onChange={setTemplateName}
              placeholder="Template name"
              objectName="template"
            />

            {schedule.type === "automation" && (
              <>
                {/* Triggers selection */}
                <TriggersEditor
                  triggersTree={triggersTree}
                  onChange={setTriggersTree}
                  chainId={chainId}
                  isTemplate
                />

                {/* SignOff setting */}
                <SignOff
                  approvers={approvers}
                  onChange={setApprovers}
                  isTemplate
                />
              </>
            )}
            <div className="flex w-full flex-row justify-end">
              <Tooltip title={requestError}>
                <Button
                  className="ml-auto"
                  disabled={
                    !!triggersTreeFlatten.error ||
                    !!requestError ||
                    editingTasks.length > 0
                  }
                  onClick={() => {
                    handleSubmit();
                  }}
                  type="button"
                >
                  Create template
                </Button>
              </Tooltip>
            </div>
          </div>
        </form>
      </DndProvider>
    </PageWrapper>
  );
};
