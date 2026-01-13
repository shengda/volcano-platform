import { TransactionStatus } from "../../gql/generated/graphql";
import { SafeCompact } from "../../safes/hooks/useSafeCompact";
import { AddressType, getAddressFromAddressType } from "../../utils/addresses";
import { AutomateTimeIntervalSettings } from "../transaction-builder/ScheduleEditor";
import {
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "../transaction-builder/tasks-editor/tasks.types";
import { TriggersEditorUINode } from "../transaction-builder/triggers-editor/triggers.types";
import { AutomationExecutionTransaction } from "../types";
import {
  makeOffchainTxGeneratorFromTasks,
  makeTxFromTasks,
} from "./taskEncoders";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { NATIVE_CURRENCY_ADDRESS } from "@fountain/protocol-sdk";
import {
  AutomationRequest,
  encodeTrigger,
  GelatoModule,
  GelatoModuleData,
  OffchainAutomationRequest,
  OnchainResolverNode,
  ResolverNode,
  Trigger,
  TRIGGER_TYPE_TIME,
} from "@fountain/protocol-sdk/src/automations";
import { AutomationEventEnriched } from "@fountain/protocol-sdk/src/indexing/automations/types";
import { AUTOMATION_MANAGER_FUNCTION_HASH } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  OffchainResolverNode,
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_OPERATOR_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { OffchainTransactionGenerator } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { MaxUint256 } from "ethers";

export const flattenTriggersTree = <
  T extends OnchainResolverNode | OffchainResolverNode,
>(
  chainId: ChainId,
  safeAddress: Address | undefined,
  current: TriggersEditorUINode,
  wipNodes: T[],
  encoder: (
    chainId: ChainId,
    node: ResolverNode,
    safeAddress: Address | undefined,
  ) => T,
): { nodes: T[]; index: number } => {
  let nodes = [...wipNodes];
  const index = nodes.length; // track the index where this node will be inserted, so parent can keep track of it
  if (current.type === "operator_resolver_node") {
    const node = encoder(
      chainId,
      {
        type: "operator_resolver_node",
        logicType: current.logicType,
        childrenIndex: [],
      },
      safeAddress,
    );
    // 1. insert node without children
    nodes.push(node);

    // 2. insert children recursively
    const childrenIndex: number[] = [];
    current.children.forEach((child) => {
      const { nodes: nodesWithChild, index: childIndex } = flattenTriggersTree(
        chainId,
        safeAddress,
        child,
        nodes,
        encoder,
      );
      nodes = nodesWithChild;
      childrenIndex.push(childIndex);
    });

    // 3. update the node with children index
    node.childrenIndexes = childrenIndex;
    nodes[index] = node;
  } else if (current.type === "balance_resolver_node") {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: Balance resolver node must have a resolver",
      );
    const targetAddress = getAddressFromAddressType(current.resolver.target);
    if (!targetAddress)
      throw new Error(
        "IncompleteTree: Balance resolver node must have a target address",
      );

    const node = encoder(
      chainId,
      {
        type: "balance_resolver_node",
        resolvers: [
          {
            condition: current.resolver.condition,
            target: Address.ofStringOrThrow(targetAddress),
            threshold: current.resolver.threshold,
            token: Address.ofStringOrThrow(current.resolver.token.address),
          },
        ],
      },
      safeAddress,
    );
    nodes.push(node);
  } else if (current.type === "gas_price_resolver_node") {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: Gas price resolver node must have a resolver",
      );
    const node = encoder(
      chainId,
      {
        type: "gas_price_resolver_node",
        maxGasPrice: current.resolver.amount,
      },
      safeAddress,
    );
    nodes.push(node);
  } else if (current.type === RESOLVER_NODE_HEALTH_FACTOR_TAG) {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: Gas price resolver node must have a resolver",
      );
    const node = encoder(
      chainId,
      {
        type: RESOLVER_NODE_HEALTH_FACTOR_TAG,
        resolver: current.resolver,
      },
      safeAddress,
    );
    nodes.push(node);
  } else if (current.type === "oracle_price_resolver_node") {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: Price resolver node must have a resolver",
      );
    const node = encoder(
      chainId,
      {
        type: "oracle_price_resolver_node",
        resolvers: [current.resolver],
      },
      safeAddress,
    );
    nodes.push(node);
  } else if (current.type === "lifi_price_resolver_node") {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: LiFi price resolver node must have a resolver",
      );
    const node = encoder(
      chainId,
      {
        type: "lifi_price_resolver_node",
        resolver: current.resolver,
      },
      safeAddress,
    );
    nodes.push(node);
  } else if (current.type === RESOLVER_NODE_RECEIVED_RECENTLY_TAG) {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: Recentlyreceived price resolver node must have a resolver",
      );

    const node = encoder(
      chainId,
      {
        type: RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
        resolver: {
          ...current.resolver,
          token: Address.ofStringOrThrow(current.resolver.token.address),
          receiver: requireNotNullish(
            getAddressFromAddressType(current.resolver.receiver),
          ),
        },
      },
      safeAddress,
    );
    nodes.push(node);
  } else if (current.type === "zero_ex_price_resolver_node") {
    if (!current.resolver)
      throw new Error(
        "IncompleteTree: ZeroEx price resolver node must have a resolver",
      );
    const node = encoder(
      chainId,
      {
        type: "zero_ex_price_resolver_node",
        resolver: current.resolver,
      },
      safeAddress,
    );
    nodes.push(node);
  }

  return { nodes, index };
};

const isOffchainTrigger = (node: TriggersEditorUINode): boolean => {
  if (node.type === RESOLVER_NODE_OPERATOR_TAG) {
    return node.children.some(isOffchainTrigger);
  }

  return [
    RESOLVER_NODE_LIFI_PRICE_TAG,
    RESOLVER_NODE_ZERO_EX_PRICE_TAG,
    RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
    RESOLVER_NODE_HEALTH_FACTOR_TAG,
  ].includes(node.type);
};

const isOffchainTask = (task: TransactionBuilderTask): boolean => {
  return [
    TransactionBuilderTaskType.LiFiSwap,
    TransactionBuilderTaskType.ZeroEx,
    TransactionBuilderTaskType.CollateralManager,
  ].includes(task.type);
};

export const hasOffchainTask = (tasks: TransactionBuilderTask[]): boolean => {
  return tasks.some((task) => isOffchainTask(task));
};

export const isOffchainAutomationRequired = (
  node: TriggersEditorUINode,
  tasks: TransactionBuilderTask[],
): boolean => {
  return isOffchainTrigger(node) || hasOffchainTask(tasks);
};

const handleSingleExecModule = (
  schedule: AutomateTimeIntervalSettings,
  resolvers: OnchainResolverNode[] | OffchainResolverNode[],
): [GelatoModule, string] | undefined => {
  // if not scheduled for recurring and no triggers, this is a single execution
  // TODO: instead of submitting these as AutomationManager transaction,
  // submit them as multisend or single transaction directly
  // TODO: i believe this is now useless, because we deal with single exec/batch transactions before we ever get here
  if (schedule.intervalInMs === undefined && resolvers.length === 0) {
    return ["SingleExec", "0x"];
  }

  return undefined;
};

const handleTriggerModule = (
  schedule: AutomateTimeIntervalSettings,
): [GelatoModule, string] => {
  // at least 1 trigger is required for recurring automation
  // if user specifies start time, use time trigger
  if (!schedule.intervalInMs) {
    throw new Error("Interval is required for recurring automation");
  }

  const moduleData = encodeTrigger({
    type: TRIGGER_TYPE_TIME,
    // if no interval is set, default to 12 seconds:
    // - if triggers (resolvers) are set, the triggers (resolvers) will be checked every 12 seconds
    // - if triggers (resolvers) are not set, the only setting is then the start time, which means user just wants to schedule this for a specific date/time
    //   hence the SingleExec above will make sure that this only runs once at start time
    interval: BigInt(schedule.intervalInMs ?? 12_000),
    start: BigInt(schedule.startTimeInMs ?? new Date().getTime()),
  });
  return ["Trigger", moduleData];
};

export const triggerToSchedule = ({
  trigger,
  deadline,
  maxExecutions,
}: {
  trigger: Trigger;
  deadline?: bigint;
  maxExecutions?: number;
}): AutomateTimeIntervalSettings | undefined => {
  if (trigger.type !== TRIGGER_TYPE_TIME) {
    return undefined;
  }
  return {
    type: "automation",
    startTimeInMs: Number(trigger.start),
    intervalInMs: Number(trigger.interval),
    endTimeInMs: deadline !== undefined ? Number(deadline) * 1000 : undefined, // Convert from unix time to ms
    maxExecutions,
  };
};

export const createOnchainAutomationRequest = async ({
  resolvers,
  tasks,
  schedule,
  approvers,
  safeAddress,
  chainId,
}: {
  chainId: ChainId;
  resolvers: OnchainResolverNode[];
  tasks: TransactionBuilderTask[];
  schedule: AutomateTimeIntervalSettings;
  approvers: AddressType[];
  safeAddress?: Address;
}): Promise<AutomationRequest> => {
  // parse transactions
  const { tx: transaction } = await makeTxFromTasks({
    tasks,
    safeAddress,
    chainId,
    isInstant: false,
  });

  // validate all addresses
  const addresses = approvers.map((addressType) => {
    const addressString = getAddressFromAddressType(addressType);
    if (!addressString) throw new Error("Invalid address type");
    return Address.ofStringOrThrow(addressString);
  });

  // Always include RESOLVER and PROXY
  const moduleData: GelatoModuleData = {
    modules: ["Resolver", "Proxy"],
    args: ["0x", "0x"],
  };

  const singleExecModule = handleSingleExecModule(schedule, resolvers);
  if (singleExecModule) {
    moduleData.modules.push(singleExecModule[0]);
    moduleData.args.push(singleExecModule[1]);
  }

  const triggerModule = handleTriggerModule(schedule);
  moduleData.modules.push(triggerModule[0]);
  moduleData.args.push(triggerModule[1]);

  const deadlineInSec = schedule.endTimeInMs
    ? BigInt(Math.floor(schedule.endTimeInMs / 1000))
    : MaxUint256;

  return {
    transaction,
    triggerResolverTree: resolvers,
    moduleData,
    approvers: addresses,
    feeToken: NATIVE_CURRENCY_ADDRESS,
    maxExecutions: schedule.maxExecutions
      ? BigInt(schedule.maxExecutions)
      : MaxUint256,
    deadline: deadlineInSec,
  };
};

export const createOffchainAutomationRequest = async ({
  chainId,
  resolvers,
  tasks,
  schedule,
  approvers,
  overrideTransaction,
}: {
  chainId: ChainId;
  resolvers: OffchainResolverNode[];
  tasks: TransactionBuilderTask[];
  schedule: AutomateTimeIntervalSettings;
  approvers: AddressType[];
  overrideTransaction?: OffchainTransactionGenerator;
}): Promise<OffchainAutomationRequest> => {
  // parse transactions
  const transaction =
    overrideTransaction ||
    (await makeOffchainTxGeneratorFromTasks(chainId, tasks)).genedTx;

  // validate all addresses
  const addresses = approvers.map((addressType) => {
    const addressString = getAddressFromAddressType(addressType);
    if (!addressString) throw new Error("Invalid address type");
    return Address.ofStringOrThrow(addressString);
  });

  // Always include PROXY
  const moduleData: GelatoModuleData = {
    modules: ["Proxy", "Web3Function"],
    args: ["0x", "0x"],
  };

  const singleExecModule = handleSingleExecModule(schedule, resolvers);
  if (singleExecModule) {
    moduleData.modules.push(singleExecModule[0]);
    moduleData.args.push(singleExecModule[1]);
  }

  const triggerModule = handleTriggerModule(schedule);
  moduleData.modules.push(triggerModule[0]);
  moduleData.args.push(triggerModule[1]);

  const deadlineInSec = schedule.endTimeInMs
    ? BigInt(Math.floor(schedule.endTimeInMs / 1000))
    : MaxUint256;

  return {
    offchainFunctionHash: AUTOMATION_MANAGER_FUNCTION_HASH,
    transactionGenerator: transaction.generator,
    transactionArgs: transaction.transactionArgs,
    resolverTreeArgs: resolvers,
    moduleData,
    approvers: addresses,
    feeToken: NATIVE_CURRENCY_ADDRESS,
    maxExecutions: schedule.maxExecutions
      ? BigInt(schedule.maxExecutions)
      : MaxUint256,
    deadline: deadlineInSec,
  };
};

export const getAutomationLogKey = (
  mode: "created" | "cancelled",
  safeAddress: string,
  taskId: string,
) => {
  switch (mode) {
    case "created":
      return [`automationCreatedLog-${safeAddress}-${taskId}`];
    case "cancelled":
      return [`automationCancelledLog-${safeAddress}-${taskId}`];
    default:
      throw new Error("Invalid mode");
  }
};

export const mapExecutionToExecutionTransaction = (
  execution: AutomationEventEnriched & { eventName: "AutomationExecuted" },
  safe: SafeCompact,
): AutomationExecutionTransaction => {
  return {
    __typename: "AutomationExecution",
    transactionIndex: execution.transactionIndex,
    status: TransactionStatus.Executed,
    safeTxHash: execution.transactionHash,
    createdAt: new Date(Number(execution.blockTimestamp) * 1000),
    safe: {
      __typename: "Safe",
      safeId: safe.safeId,
      name: safe.name,
      safeAddress: safe.safeAddress,
      approvalThreshold: safe.approvalThreshold,
      chainId: safe.chainId,
    },
    createdBy: {
      __typename: "Safe",
      address: safe.safeAddress,
      firstName: "Automation",
      lastName: "Executed",
      email: undefined,
    },
    executionDetails: undefined,
  };
};
