import { Button } from "../components/ui/Button";
import { CustomAbi } from "../gql/generated/graphql";
import { SelectSafeInput } from "../safes/components/SelectSafeInput";
import { SafeCompact } from "../safes/hooks/useSafeCompact";
import { useSafeWithBalanceAndPolicies } from "../safes/hooks/useSafeWithBalanceAndPolicies";
import { ReviewTransactionModal } from "../transactions/components/ReviewTransactionModal";
import { useCustomSmartContractsAbisByAddress } from "../transactions/hooks/useCustomSmartContractsAbis";
import { useLazyGenerateTransactionFromArgs } from "../transactions/hooks/useGenerateTransactionFromArgs";
import { Tooltip } from "../ui/components/Tooltip";
import { useQueryParams } from "../utils";
import { AddressType } from "../utils/addresses";
import { useUserSafeRoles } from "../utils/hooks/useUserSafeRole";
import { useEthersSigner } from "../wallet/utils/ethersAdapter";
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
import { NameReviewCard } from "./transaction-builder/reviews/NameReviewCard";
import { ScheduleReviewCard } from "./transaction-builder/reviews/ScheduleReviewCard";
import { SignOffReviewCard } from "./transaction-builder/reviews/SignOffReviewCard";
import { TasksReviewCard } from "./transaction-builder/reviews/TasksReviewCard";
import { TriggersReviewCard } from "./transaction-builder/reviews/TriggersReviewCard";
import { TasksEditor } from "./transaction-builder/tasks-editor";
import {
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "./transaction-builder/tasks-editor/tasks.types";
import { TriggersEditor } from "./transaction-builder/triggers-editor";
import { TriggersEditorUINode } from "./transaction-builder/triggers-editor/triggers.types";
import { getFlattenedTriggersTree, getTriggersAreSelected } from "./utils";
import { usePrepareAutomationTransaction } from "./utils/prepareAutomationTransaction";
import { usePrepareInstantTransaction } from "./utils/prepareInstantTransaction";
import { usePrepareIntents } from "./utils/prepareIntents";
import {
  isReadyToCompileTxBuilderRequest,
  compileTxBuilderRequest,
} from "./utils/taskEncoders";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useCallback, useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useWalletClient } from "wagmi";

export interface ViewOnlyTransactionBuilderProps {
  _safeId: string | undefined;
  _triggersTree?: TriggersEditorUINode;
  _tasks: TransactionBuilderTask[];
  _schedule?: ScheduleSettings;
  _approvers?: AddressType[];
  _automationName?: string;
  alreadyExecuted: boolean;
}

export const TransactionBuilderBody = ({
  props,
  isTemplate,
  isViewOnly = false,
}: {
  props?: ViewOnlyTransactionBuilderProps;
  isTemplate?: boolean;
  isViewOnly?: boolean;
}) => {
  ////////////
  // params //
  ////////////

  // Safe setting
  const params = useQueryParams();
  const preSelectedSafeId = params.get("safeId");

  // if editing an existing automation
  const isEditExistingAutomation = params.get("edit") === "true";

  const isAutomationRawFromParams = params.get("isAutomation");
  const isAutomationFromParams =
    isAutomationRawFromParams &&
    !Number.isNaN(Number(isAutomationRawFromParams))
      ? !!Number(isAutomationRawFromParams)
      : false;

  const defaultSchedule = (
    isAutomationFromParams ? DEFAULT_AUTOMATION_SCHEDULE : { type: "instant" }
  ) satisfies ScheduleSettings;

  ///////////////
  // useStates //
  ///////////////
  const [safeId, setSafeId] = useState<string | undefined>(
    preSelectedSafeId ?? props?._safeId,
  );
  const [schedule, setSchedule] = useState<ScheduleSettings>(
    props?._schedule ?? defaultSchedule,
  );

  const [triggersTree, setTriggersTree] = useState<
    TriggersEditorUINode | undefined
  >(props?._triggersTree);
  const [tasks, setTasks] = useState<TransactionBuilderTask[]>(
    props?._tasks ?? [EMPTY_TRANSFER_TASK],
  );
  const [approvers, setApprovers] = useState<AddressType[]>(
    props?._approvers ?? [],
  );
  const [reviewing, setReviewing] = useState(false);
  const [nonce, setNonce] = useState<number | undefined>();

  // IDs of tasks that are being edited
  const [editingTasks, setEditingTasks] = useState<string[]>([]);
  const [newCustomAbis, setNewCustomAbis] = useState<
    Record<Address, CustomAbi>
  >({});

  const [automationName, setAutomationName] = useState<string>(
    props?._automationName ?? "",
  );

  /////////////////////
  // queries / hooks //
  /////////////////////
  const { data: walletClient } = useWalletClient();
  const { safe, loading: isLoadingSafe } = useSafeWithBalanceAndPolicies({
    safeId,
  });
  const { existingAbis } = useCustomSmartContractsAbisByAddress(safe?.chainId);
  const { data: userSafeRoles } = useUserSafeRoles(safe?.safeId);
  const walletSigner = useEthersSigner();

  ///////////////
  // mutations //
  ///////////////
  const [prepareIntents] = usePrepareIntents();
  const [prepareInstantTransaction] = usePrepareInstantTransaction();
  const [prepareAutomationTransaction] = usePrepareAutomationTransaction();
  const [lazyGenTransaction] = useLazyGenerateTransactionFromArgs();

  /////////////
  // derived //
  /////////////
  const chainId = safe ? ChainId.ofIntOrThrow(BigInt(safe.chainId)) : undefined;
  const safeAddress = safe
    ? Address.ofStringOrThrow(safe.safeAddress)
    : undefined;

  // triggers are valid if: instant or hypernative (dont need triggers)
  // if automation, either dont specify any, or they must each have a resolver attribute
  const triggersAreSelected = getTriggersAreSelected({
    schedule,
    triggersTree,
  });

  const { error: requestError } = isReadyToCompileTxBuilderRequest({
    walletClient,
    safe,
    noTriggersSelected: !triggersAreSelected,
    chainId,
    tasks,
    schedule,
    name: automationName,
  });

  ///////////////
  // callbacks //
  ///////////////
  const handleChangeSafe = useCallback(
    (newSafe?: SafeCompact) => {
      if (newSafe && newSafe.safeId !== safeId && !isTemplate) {
        // Some tasks depend on safe data so reset them to make sure
        // tasks are not in invalid state.
        // Only do this when not a template.
        setTriggersTree(undefined);
        setTasks([EMPTY_TRANSFER_TASK]);
      }
      // when safe changes, need to update fromAddress for lifi swap tasks
      for (const task of tasks) {
        if (task.type === TransactionBuilderTaskType.LiFiSwap && task.data) {
          task.data = { ...task.data, fromAddress: newSafe?.safeAddress };
        }
      }

      setSafeId(newSafe?.safeId);
    },
    [safeId, isTemplate, tasks],
  );

  const handleSubmit = useCallback(
    async (isDryrun: boolean = false) => {
      if (
        !safe ||
        chainId === undefined ||
        safeAddress === undefined ||
        !walletClient ||
        requestError
      )
        throw new Error("Request is not ready!");

      const {
        automationRequest,
        instantTransaction,
        hypernativeIntents,
        txType,
      } = await compileTxBuilderRequest({
        walletClient,
        safe,
        chainId,
        triggersTreeFlatten: getFlattenedTriggersTree({
          schedule,
          triggersTree,
          chainId: safe?.chainId,
          safeAddress,
          tasks,
        }),
        tasks,
        schedule,
        approvers,
        lazyGenTransaction,
        automationName,
      });

      if (
        !automationRequest &&
        !instantTransaction &&
        !hypernativeIntents?.length
      ) {
        throw new Error("Something went wrong");
      }

      const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
        chainId,
        safeAddress,
      );

      if (safeSdk === NO_SAFE_AT_ADDRESS) {
        throw new Error("No safe found at address");
      }

      // deal with hypernative intents first
      if (hypernativeIntents?.length) {
        if (!walletSigner) throw new Error("Wallet signer not found");
        await prepareIntents({
          hypernativeIntents,
          chainId,
          walletSigner,
          signerAddress: Address.ofStringOrThrow(walletClient.account.address),
          safe,
        });
        return;
      }

      if (nonce === undefined) throw new Error("Nonce is required");

      // for the purposes of proposing transaction template

      if (instantTransaction) {
        await prepareInstantTransaction({
          nonce,
          chainId,
          instantTransaction,
          safe,
          tasks,
          txType,
          userSafeRoles: userSafeRoles ?? [],
          signerAddress: Address.ofStringOrThrow(walletClient.account.address),
          walletSigner,
          newCustomAbis,
        });
        return;
      } else if (automationRequest) {
        await prepareAutomationTransaction({
          nonce,
          chainId,
          automationRequest,
          safe,
          automationName,
          signerAddress: Address.ofStringOrThrow(walletClient.account.address),
          newCustomAbis,
          isDryrun,
        });
        return;
      } else throw new Error("Invalid request");
    },
    [
      safe,
      chainId,
      safeAddress,
      walletClient,
      requestError,
      schedule,
      triggersTree,
      tasks,
      approvers,
      lazyGenTransaction,
      automationName,
      nonce,
      walletSigner,
      prepareIntents,
      prepareInstantTransaction,
      userSafeRoles,
      newCustomAbis,
      prepareAutomationTransaction,
    ],
  );

  return (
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
          {/* Select a Safe */}
          <SelectSafeInput
            value={safe?.safeId}
            onChange={handleChangeSafe}
            viewOnly={
              isViewOnly || !!preSelectedSafeId || isEditExistingAutomation
            }
            isLoading={isLoadingSafe}
          />
          {/* Tasks selection */}
          <TasksEditor
            userSafeRoles={userSafeRoles ?? []}
            safe={isLoadingSafe ? undefined : safe}
            chainId={safe?.chainId}
            tasks={tasks}
            onChange={setTasks}
            newCustomAbis={newCustomAbis}
            existingCustomAbis={existingAbis}
            editingTasks={editingTasks}
            setNewCustomAbis={setNewCustomAbis}
            setEditingTasks={setEditingTasks}
            isAutomation={schedule.type === "automation"}
            viewOnly={isViewOnly}
          />

          {/* Time selection */}
          <ScheduleEditor
            isNotOwner={
              userSafeRoles ? !userSafeRoles.includes("owner") : undefined
            }
            schedule={schedule}
            safeIsSelected={isLoadingSafe ? false : !!safe}
            onChangeSchedule={setSchedule}
            viewOnly={isViewOnly || !safe} // disable schedule editor if no safe is selected
            alreadyExecuted={props?.alreadyExecuted}
          />
          {["hypernative", "automation"].includes(schedule.type) && (
            <NameEditor
              name={automationName}
              onChange={setAutomationName}
              viewOnly={isViewOnly}
              placeholder="Automation name"
            />
          )}

          {schedule.type === "automation" && (
            <>
              {/* Triggers selection */}
              <TriggersEditor
                triggersTree={triggersTree}
                safe={isLoadingSafe ? undefined : safe}
                chainId={safe?.chainId}
                viewOnly={isViewOnly}
                onChange={setTriggersTree}
              />

              {/* SignOff setting */}
              <SignOff
                approvers={approvers}
                onChange={setApprovers}
                viewOnly={isViewOnly}
                safeIsSelected={isLoadingSafe ? false : !!safe}
              />
            </>
          )}
          {!isViewOnly && (
            <div className="flex w-full flex-row justify-end">
              <Tooltip title={requestError}>
                <Button
                  className="ml-auto"
                  disabled={
                    !triggersAreSelected ||
                    !!requestError ||
                    editingTasks.length > 0
                  }
                  onClick={() => {
                    setReviewing(true);
                  }}
                  type="button"
                >
                  Review transaction
                </Button>
              </Tooltip>
            </div>
          )}
        </div>
      </form>
      <ReviewTransactionModal
        safeId={safe?.safeId}
        isOpen={reviewing}
        ReviewStep={
          <div className="flex w-full flex-col gap-3">
            <div className="flex w-full flex-col gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body">
              <div className="flex items-center justify-between">
                <p className="text-muted">Nonce</p>
                <p>#{nonce}</p>
              </div>
            </div>

            {schedule.type === "automation" && (
              <>
                <NameReviewCard automationName={automationName} />
                <ScheduleReviewCard schedule={schedule} />
              </>
            )}

            {triggersTree && <TriggersReviewCard triggers={triggersTree} />}

            <TasksReviewCard tasks={tasks} />

            <SignOffReviewCard approvers={approvers} />
          </div>
        }
        onSubmit={handleSubmit}
        // only allow dryrun submit if automation is enabled
        // this is because instant transaction doesnt really need admin debug dryruns
        onDryrunSubmit={
          // () => handleSubmit(true)
          schedule.type === "automation" ? () => handleSubmit(true) : undefined
        }
        // nonce automatically set to -1 when proposing transaction template
        showNonceStep={schedule.type !== "hypernative"}
        nonce={nonce}
        onChangeNonce={setNonce}
        onClose={() => setReviewing(false)}
        keepCurrentNonce={isEditExistingAutomation}
      />
    </DndProvider>
  );
};
