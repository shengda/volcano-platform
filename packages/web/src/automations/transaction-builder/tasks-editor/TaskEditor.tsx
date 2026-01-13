import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { CustomAbi } from "../../../gql/generated/graphql";
import { SafeWithBalanceAndPolicies } from "../../../safes/types";
import { Divider } from "../../../ui";
import { LiFiIcon } from "../../../ui/assets/LiFiIcon";
import { ZeroExIcon } from "../../../ui/assets/ZeroExIcon";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { CollateralManagerTaskForm } from "./CollateralManagerTaskForm";
import {
  LendingTaskForm,
  LendingTaskFormBaseProps,
  LendingTaskFormProps,
} from "./LendingTaskForm";
import { RemovePositionTaskForm } from "./RemovePositionTaskForm";
import {
  SmartContractBaseProps,
  SmartContractPropsWrapper,
  SmartContractTaskFormWrapper,
} from "./SmartContractTaskForm";
import { SplitterTaskForm } from "./SplitterTaskForm";
import {
  BaseTransferTaskProps,
  TransferTaskForm,
  TransferTaskProps,
} from "./TransferTaskForm";
import { CollateralManagerTaskPreview } from "./previews/CollateralManagerTaskPreview";
import { LendingTaskPreview } from "./previews/LendingTaskPreview";
import { LiFiSwapTaskPreview } from "./previews/LiFiSwapTaskPreview";
import { RemovePositionTaskPreview } from "./previews/RemovePositionTaskPreview";
import { SmartContractTaskPreview } from "./previews/SmartContractTaskPreview";
import { SplitterTaskPreview } from "./previews/SplitterTaskPreview";
import { TransferTaskPreview } from "./previews/TransferTaskPreview";
import { ZeroExSwapTaskPreview } from "./previews/ZeroExSwapTaskPreview";
import {
  LiFiSwapTaskForm,
  LiFiTaskFormBaseProps,
  LiFiTaskFormProps,
} from "./swaps/LiFiSwapTaskForm";
import {
  ZeroExSwapTaskForm,
  ZeroExTaskFormBaseProps,
  ZeroExTaskFormProps,
} from "./swaps/ZeroExSwapTaskForm";
import {
  DELEGATE_TASK_TYPES,
  SWAP_TASK_TYPES,
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "./tasks.types";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowPathIcon,
  LinkIcon,
  ArrowsRightLeftIcon,
  DocumentTextIcon,
  ScissorsIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import { ShieldExclamationIcon } from "@heroicons/react/24/outline";
import { useCallback } from "react";

export type BaseTaskEditorProps = {
  chainId: ChainId | undefined;
  draggable?: boolean;
  index: number;
  task: TransactionBuilderTask;
  newCustomAbis: Record<Address, CustomAbi>;
  onChange?: (task: TransactionBuilderTask) => void;
  onDelete?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onNewCustomAbi: (abi: CustomAbi) => void;
  onChangeTaskStatus: (isEdited: boolean) => void;
  isEditing?: boolean;
  isAutomation?: boolean;
  isBatch?: boolean;
  viewOnly?: boolean;
  customAbis?: Record<Address, CustomAbi>;
};

export type TaskEditorProps = BaseTaskEditorProps &
  (
    | {
        safe: SafeWithBalanceAndPolicies | undefined;
        userSafeRoles: UserSafeRoleType[];
        isTemplate?: false;
      }
    | {
        safe?: undefined;
        userSafeRoles?: undefined;
        isTemplate: true;
      }
  );

const PreviewContent = ({
  task,
  index,
  viewOnly,
  onChangeTaskStatus,
  onDelete,
  customAbis,
}: TaskEditorProps) => {
  if (!task.data) return null;
  switch (task.type) {
    case TransactionBuilderTaskType.Transfer:
      return (
        <TransferTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
        />
      );
    case TransactionBuilderTaskType.SmartContract:
      return (
        <SmartContractTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
          customAbis={customAbis}
        />
      );
    case TransactionBuilderTaskType.RemovePosition:
      return (
        <RemovePositionTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
        />
      );
    case TransactionBuilderTaskType.CollateralManager:
      return (
        <CollateralManagerTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
        />
      );
    case TransactionBuilderTaskType.Splitter:
      return (
        <SplitterTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
        />
      );
    case TransactionBuilderTaskType.ZeroEx:
      return (
        <ZeroExSwapTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
          showReceiveValue={false}
        />
      );
    case TransactionBuilderTaskType.LiFiSwap:
      return (
        <LiFiSwapTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
          showReceiveValue={false}
        />
      );
    case TransactionBuilderTaskType.Lending:
      return (
        <LendingTaskPreview
          data={task.data}
          index={index}
          viewOnly={viewOnly}
          onEdit={() => onChangeTaskStatus(true)}
          onDelete={onDelete}
        />
      );
    default:
      return null;
  }
};

const Form = ({
  task,
  safe,
  chainId,
  isAutomation,
  onChange,
  userSafeRoles,
  onChangeTaskStatus,
  onNewCustomAbi,
  newCustomAbis,
  onDelete,
  isTemplate,
}: TaskEditorProps) => {
  switch (task.type) {
    case TransactionBuilderTaskType.Transfer:
      return (() => {
        const _props: BaseTransferTaskProps = {
          chainId,
          value: task.data,
          isAutomation,
          disabled: !safe && !isTemplate,
          onDelete,
          onChange: (value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          },
        };
        let props: TransferTaskProps;
        if (isTemplate) {
          props = { ..._props, isTemplate: true, safe: undefined };
        } else {
          props = { ..._props, isTemplate: false, safe: safe };
        }
        return <TransferTaskForm {...props} />;
      })();
    case TransactionBuilderTaskType.SmartContract:
      return (() => {
        const _props: SmartContractBaseProps = {
          chainId: chainId,
          onDelete: onDelete,
          value: task.data,
          onChange: (value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          },
          onNewCustomAbi: onNewCustomAbi,
          newCustomAbis: newCustomAbis,
        };
        let props: SmartContractPropsWrapper;
        if (isTemplate) {
          props = {
            ..._props,
            isTemplate: true,
            safe: undefined,
            userSafeRoles: undefined,
          };
        } else {
          props = {
            ..._props,
            isTemplate: false,
            safe: safe,
            userSafeRoles: userSafeRoles,
          };
        }
        return <SmartContractTaskFormWrapper {...props} />;
      })();
    case TransactionBuilderTaskType.Splitter:
      return (
        <SplitterTaskForm
          chainId={chainId}
          data={task.data}
          disabled={!safe && !isTemplate}
          onDelete={onDelete}
          onChange={(value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          }}
        />
      );
    case TransactionBuilderTaskType.ZeroEx:
      return (() => {
        const _props: ZeroExTaskFormBaseProps = {
          chainId: chainId,
          value: task.data,
          onDelete: onDelete,
          onChange: (value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          },
          isAutomation: isAutomation,
        };
        let props: ZeroExTaskFormProps;
        if (isTemplate) {
          props = { ..._props, isTemplate: true, safe: undefined };
        } else {
          props = { ..._props, isTemplate: false, safe: safe };
        }
        return <ZeroExSwapTaskForm {...props} />;
      })();
    case TransactionBuilderTaskType.LiFiSwap:
      return (() => {
        const _props: LiFiTaskFormBaseProps = {
          chainId: chainId,
          value: task.data,
          onDelete: onDelete,
          onChange: (value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          },
          isAutomation,
        };
        let props: LiFiTaskFormProps;
        if (isTemplate) {
          props = { ..._props, isTemplate: true, safe: undefined };
        } else {
          props = { ..._props, isTemplate: false, safe: safe };
        }
        return <LiFiSwapTaskForm {...props} />;
      })();
    case TransactionBuilderTaskType.RemovePosition:
      return (
        <RemovePositionTaskForm
          value={task.data}
          onDelete={onDelete}
          onChange={(value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          }}
          chainId={chainId ?? ChainId.ETH_MAINNET}
        />
      );
    case TransactionBuilderTaskType.CollateralManager:
      return (
        <CollateralManagerTaskForm
          value={task.data}
          onDelete={onDelete}
          onChange={(value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          }}
          chainId={chainId ?? ChainId.ETH_MAINNET}
        />
      );
    case TransactionBuilderTaskType.Lending:
      return (() => {
        const _props: LendingTaskFormBaseProps = {
          chainId,
          value: task.data,
          isAutomation: isAutomation,
          onChange: (value) => {
            onChange?.({ ...task, data: value });
            onChangeTaskStatus(false);
          },
        };
        let props: LendingTaskFormProps;
        if (isTemplate) {
          props = { ..._props, isTemplate: true, safe: safe };
        } else {
          props = { ..._props, isTemplate: false, safe: undefined };
        }

        return <LendingTaskForm {...props} />;
      })();
    default:
      return <p>Task not supported yet.</p>;
  }
};

export const TaskEditor: React.FC<TaskEditorProps> = (props) => {
  const {
    draggable,
    index,
    onChange,
    onMoveDown,
    onMoveUp,
    safe,
    userSafeRoles,
    task,
    isBatch,
    isEditing,
    isTemplate,
  } = props;
  const showPreview = !isEditing && task.data !== undefined;
  const isOwner = userSafeRoles?.includes("owner") ?? false;

  const filterOptions = useCallback(
    (option: OptionType) => {
      // We don't support proofs for batch swaps so hide them
      if (
        !isTemplate &&
        isBatch &&
        !isOwner &&
        SWAP_TASK_TYPES.includes(option.type)
      )
        return false;

      if (!DELEGATE_TASK_TYPES.includes(option.type))
        return isOwner || isTemplate;
      return true;
    },
    [isOwner, isBatch, isTemplate],
  );

  return (
    <DraggablePreviewCard
      id={task.id}
      dragType="tasks"
      index={index}
      showPreview={showPreview}
      previewContent={<PreviewContent {...props} />}
      draggable={draggable}
      onMoveDown={onMoveDown}
      onMoveUp={onMoveUp}
      className={
        !showPreview
          ? "flex w-full flex-col gap-3 rounded-xl border border-information bg-alert-information p-4"
          : "flex w-full rounded-xl border border-primary"
      }
    >
      <Select
        value={task.type}
        onValueChange={(e) => {
          onChange?.({
            type: e as TransactionBuilderTaskType,
            id: task.id,
            data: undefined,
          });
        }}
        disabled={!safe && !isTemplate}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Task Type</SelectLabel>
            {SELECT_OPTIONS.filter(filterOptions).map((option) => (
              <SelectItem key={option.type} value={option.type}>
                <div className="flex items-center gap-2">
                  <option.icon className="h-4 w-4" />
                  <p>{option.label}</p>
                  {option.details}
                </div>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Form {...props} />
    </DraggablePreviewCard>
  );
};

const SELECT_OPTIONS = [
  {
    label: "Transfer",
    type: TransactionBuilderTaskType.Transfer,
    icon: ArrowsRightLeftIcon,
  },
  {
    label: "Lending",
    type: TransactionBuilderTaskType.Lending,
    icon: BanknotesIcon,
  },
  {
    label: "Smart Contract",
    type: TransactionBuilderTaskType.SmartContract,
    icon: DocumentTextIcon,
  },
  {
    label: "Remove Position",
    type: TransactionBuilderTaskType.RemovePosition,
    icon: ShieldExclamationIcon,
  },
  {
    label: "Collateral Manager",
    type: TransactionBuilderTaskType.CollateralManager,
    icon: ShieldExclamationIcon,
  },
  {
    label: "Split",
    type: TransactionBuilderTaskType.Splitter,
    icon: ScissorsIcon,
  },
  {
    label: "Swap",
    type: TransactionBuilderTaskType.ZeroEx,
    icon: ArrowPathIcon,
    details: (
      <>
        <Divider variant="verticalS" />
        <p className="text-sm">0x</p>
        <ZeroExIcon />
      </>
    ),
  },
  {
    label: "Bridge",
    type: TransactionBuilderTaskType.LiFiSwap,
    icon: LinkIcon,
    details: (
      <>
        <Divider variant="verticalS" />
        <p className="text-sm">LiFi</p>
        <LiFiIcon />
      </>
    ),
  },
];

type OptionType = (typeof SELECT_OPTIONS)[number];
