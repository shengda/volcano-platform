import z from "zod";
import { Address } from "../types/Address";
import { DecodeFunction, MaybeDecoded } from "..";
import { TxSchema } from "../safe/types";
import {
  AutomationManager__factory,
  BalanceTriggerResolver__factory,
  GasPriceTriggerResolver__factory,
  MultiSend__factory,
  PriceTriggerResolver__factory,
} from "@fountain/solidity";
import {
  AND,
  OR,
  OPERAND,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { encodeFunctionData } from "viem";
import { AUTOMATION_MANAGER_FUNCTION_HASH } from "../networks";
import { OffchainResolverNodeSchema } from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { MaxUint256 } from "ethers";

// Mapped to enum LogicType in libs/TriggerResolverLib.sol

export const LOGIC_TYPES = ["AND", "OR", "OPERAND"] as const;
export type LogicType = (typeof LOGIC_TYPES)[number];

const LogicTypeSchema = z
  .union([z.literal(AND), z.literal(OR), z.literal(OPERAND)])
  .transform<LogicType>((value) => {
    switch (value) {
      case AND:
        return "AND";
      case OR:
        return "OR";
      case OPERAND:
        return "OPERAND";
    }
  });
export const LOGIC_TYPE_TO_BIGINT: Record<
  LogicType,
  typeof AND | typeof OR | typeof OPERAND
> = {
  AND: AND,
  OR: OR,
  OPERAND: OPERAND,
};
export const NUMBER_TO_LOGIC_TYPE: Record<number, LogicType> = {
  [0]: "AND",
  [1]: "OR",
  [2]: "OPERAND",
};

export const RESOLVER_NODE_OPERATOR_TAG = "operator_resolver_node";
// On-chain resolvers, but can be resolved off-chain if mapped to RESOLVER_NODE_ONCHAIN_TAG
export const RESOLVER_NODE_BALANCE_TAG = "balance_resolver_node";
export const RESOLVER_NODE_GAS_PRICE_TAG = "gas_price_resolver_node";
export const RESOLVER_NODE_ORACLE_PRICE_TAG = "oracle_price_resolver_node";

// Mapped to struct Operand in lib/TriggerResolverLib.sol
const OnchainOperandSchema = z.object({
  resolver: Address.schema,
  resolverArgs: z.string(),
});
export type OnchainOperand = z.infer<typeof OnchainOperandSchema>;

// Mapped to struct TriggerResolverNode in lib/TriggerResolverLib.sol
const OnchainResolverNodeSchema = z.object({
  logicType: LogicTypeSchema,
  operand: OnchainOperandSchema,
  childrenIndexes: z.array(z.number()),
});
export type OnchainResolverNode = z.infer<typeof OnchainResolverNodeSchema>;

export const OffchainResolverTreeSchema = z.array(OffchainResolverNodeSchema);

export type OffchainResolverTree = z.infer<typeof OffchainResolverTreeSchema>;

// Mapped to enum Module in lib/GelatoTypes.sol
export const RESOLVER = 0n;
export const DEPRECATED_TIME = 1n;
export const PROXY = 2n;
export const SINGLE_EXEC = 3n;
export const WEB3_FUNCTION = 4n;
export const TRIGGER = 5n;

export const GELATO_MODULES = [
  "Resolver",
  "DeprecatedTime",
  "Proxy",
  "SingleExec",
  "Web3Function",
  "Trigger",
] as const;
export type GelatoModule = (typeof GELATO_MODULES)[number];

const GelatoModuleSchema = z
  .union([
    z.literal(RESOLVER),
    z.literal(DEPRECATED_TIME),
    z.literal(PROXY),
    z.literal(SINGLE_EXEC),
    z.literal(WEB3_FUNCTION),
    z.literal(TRIGGER),
  ])
  .transform<GelatoModule>((value) => {
    switch (value) {
      case RESOLVER:
        return "Resolver";
      case DEPRECATED_TIME:
        return "DeprecatedTime";
      case PROXY:
        return "Proxy";
      case SINGLE_EXEC:
        return "SingleExec";
      case WEB3_FUNCTION:
        return "Web3Function";
      case TRIGGER:
        return "Trigger";
    }
  });
const GELATO_MODULE_TO_BIGINT: Record<GelatoModule, bigint> = {
  Resolver: RESOLVER,
  DeprecatedTime: DEPRECATED_TIME,
  Proxy: PROXY,
  SingleExec: SINGLE_EXEC,
  Web3Function: WEB3_FUNCTION,
  Trigger: TRIGGER,
};

const GelatoModuleDataSchema = z.object({
  modules: z.array(GelatoModuleSchema),
  args: z.array(z.string()),
});
export type GelatoModuleData = z.infer<typeof GelatoModuleDataSchema>;

// Mapped to struct AutomationRequest in automations/AutomationManager.sol
const AutomationRequestSchema = z.object({
  transaction: TxSchema,
  triggerResolverTree: z.array(OnchainResolverNodeSchema),
  moduleData: GelatoModuleDataSchema,
  maxExecutions: z.bigint(),
  deadline: z.bigint().default(MaxUint256),
  approvers: z.array(Address.schema),
  feeToken: Address.schema,
});
export type AutomationRequest = z.infer<typeof AutomationRequestSchema>;

// Mapped to struct OffchainAutomationRequest in automations/AutomationManager.sol
const OffchainAutomationRequestSchema = z.object({
  offchainFunctionHash: z.string(),
  transactionGenerator: z.string(), // TODO: replace with literal
  transactionArgs: z.string(),
  resolverTreeArgs: z.array(OffchainResolverNodeSchema),
  moduleData: GelatoModuleDataSchema,
  maxExecutions: z.bigint(),
  deadline: z.bigint().default(MaxUint256),
  approvers: z.array(Address.schema),
  feeToken: Address.schema,
});
export type OffchainAutomationRequest = z.infer<
  typeof OffchainAutomationRequestSchema
>;

export const CREATE_AUTOMATION_TAG = "CreateAutomation";
export const CREATE_OFFCHAIN_AUTOMATION_TAG = "CreateOffchainAutomation";
export const PRECOMPUTE_OFFCHAIN_TASK_ID = "PrecomputeOffchainTaskId";
export const PRECOMPUTE_ONCHAIN_TASK_ID = "PrecomputeOnchainTaskId";
export const CANCEL_AUTOMATION_TAG = "CancelAutomation";
export const PAUSE_AUTOMATION_TAG = "PauseAutomation";
export const UNPAUSE_AUTOMATION_TAG = "UnpauseAutomation";

type AutomationManagerChanges = Readonly<{
  [CREATE_AUTOMATION_TAG]: Readonly<{
    type: typeof CREATE_AUTOMATION_TAG;
    request: AutomationRequest;
  }>;
  [CREATE_OFFCHAIN_AUTOMATION_TAG]: Readonly<{
    type: typeof CREATE_OFFCHAIN_AUTOMATION_TAG;
    request: OffchainAutomationRequest;
  }>;
  [PRECOMPUTE_OFFCHAIN_TASK_ID]: Readonly<{
    type: typeof PRECOMPUTE_OFFCHAIN_TASK_ID;
    request: OffchainAutomationRequest;
    safeAddress: Address;
  }>;
  [PRECOMPUTE_ONCHAIN_TASK_ID]: Readonly<{
    type: typeof PRECOMPUTE_ONCHAIN_TASK_ID;
    request: AutomationRequest;
    safeAddress: Address;
  }>;
  [CANCEL_AUTOMATION_TAG]: Readonly<{
    type: typeof CANCEL_AUTOMATION_TAG;
    safe: Address;
    automationNonce: bigint;
    taskId: string;
  }>;
  [PAUSE_AUTOMATION_TAG]: Readonly<{
    type: typeof PAUSE_AUTOMATION_TAG;
    safe: Address;
    automationNonce: bigint;
  }>;
  [UNPAUSE_AUTOMATION_TAG]: Readonly<{
    type: typeof UNPAUSE_AUTOMATION_TAG;
    safe: Address;
    automationNonce: bigint;
  }>;
}>;

// createAutomation(AutomationRequest request)
export type CreateAutomationTransaction =
  AutomationManagerChanges[typeof CREATE_AUTOMATION_TAG];

// createOffchainAutomation(OffchainAutomationRequest request)
export type CreateOffchainAutomationTransaction =
  AutomationManagerChanges[typeof CREATE_OFFCHAIN_AUTOMATION_TAG];

// createOffchainAutomation(OffchainAutomationRequest request)
export type PrecomputeOffchainTaskIdTransaction =
  AutomationManagerChanges[typeof PRECOMPUTE_OFFCHAIN_TASK_ID];
export type PrecomputeOnchainTaskIdTransaction =
  AutomationManagerChanges[typeof PRECOMPUTE_ONCHAIN_TASK_ID];

// cancelAutomation(byte32 automationNonce, bytes32 taskId)
export type CancelAutomationTransaction =
  AutomationManagerChanges[typeof CANCEL_AUTOMATION_TAG];

// pauseAutomation(address safe, uint256 automationNonce)
export type PauseAutomationTransaction =
  AutomationManagerChanges[typeof PAUSE_AUTOMATION_TAG];

// unpauseAutomation(address safe, uint256 automationNonce)
export type UnpauseAutomationTransaction =
  AutomationManagerChanges[typeof UNPAUSE_AUTOMATION_TAG];

export const balanceTriggerResolverABI = BalanceTriggerResolver__factory.abi;
export const priceTriggerResolverABI = PriceTriggerResolver__factory.abi;
export const gasPriceTriggerResolverABI = GasPriceTriggerResolver__factory.abi;

export const multisendABI = MultiSend__factory.abi;

export const automationManagerABI = AutomationManager__factory.abi;
export const automationManagerInterface =
  AutomationManager__factory.createInterface();

const isOfSelector = (
  data: string,
  functionName: Parameters<typeof automationManagerInterface.getFunction>[0],
): boolean => {
  return (
    data.slice(0, 10) ===
    automationManagerInterface.getFunction(functionName)?.selector
  );
};

export type AutomationManagerChange =
  AutomationManagerChanges[keyof AutomationManagerChanges];

type Encoder<T> = Readonly<{
  encode(t: T): string;
  decode: DecodeFunction<T>;
}>;

export const encodeOnChainTriggerResolver = (
  triggerResolverTree: OnchainResolverNode[],
) => {
  return triggerResolverTree.map((node) => {
    return {
      logicType: +LOGIC_TYPE_TO_BIGINT[node.logicType].toString(),
      operand: {
        resolver: node.operand.resolver as `0x${string}`,
        resolverArgs: node.operand.resolverArgs as `0x${string}`,
      },
      childrenIndexes: node.childrenIndexes.map((index) => index),
    };
  });
};

const getCreateOnchainAutomationArgs = (request: AutomationRequest) => {
  return {
    transaction: {
      ...request.transaction,
      value: BigInt(request.transaction.value),
      data: request.transaction.data as `0x${string}`,
      operation: request.transaction.operation,
    },
    approvers: request.approvers,
    feeToken: request.feeToken,
    moduleData: {
      modules: request.moduleData.modules.map(
        (module) => +`${GELATO_MODULE_TO_BIGINT[module]}`,
      ),
      args: request.moduleData.args as `0x${string}`[],
    },
    maxExecutions: request.maxExecutions,
    deadline: request.deadline,
    triggerResolverTree: encodeOnChainTriggerResolver(
      request.triggerResolverTree,
    ),
  };
};

export type FormattedOffchainAutomationArgs = ReturnType<
  typeof getCreateOffchainAutomationArgs
>;
export const getCreateOffchainAutomationArgs = (
  request: OffchainAutomationRequest,
) => {
  return {
    offchainFunctionHash: AUTOMATION_MANAGER_FUNCTION_HASH,
    transactionArgs: request.transactionArgs,
    transactionGenerator: request.transactionGenerator,
    approvers: request.approvers,
    feeToken: request.feeToken,
    maxExecutions: request.maxExecutions,
    deadline: request.deadline,
    moduleData: {
      modules: request.moduleData.modules.map(
        (module) => +`${GELATO_MODULE_TO_BIGINT[module]}`,
      ),
      args: request.moduleData.args as `0x${string}`[],
    },
    resolverTreeArgs: JSON.stringify(
      request.resolverTreeArgs.map((node) => {
        return {
          logicType: node.logicType, // TODO: Check this
          operand: {
            resolver: node.operand.resolver,
            resolverArgs: node.operand.resolverArgs,
            triggerResolverAddress: node.operand.triggerResolverAddress,
          },
          childrenIndexes: node.childrenIndexes.map((index) => index),
        };
      }),
    ),
  };
};

const ENCODERS: Readonly<{
  [K in keyof AutomationManagerChanges]: Encoder<AutomationManagerChanges[K]>;
}> = {
  [CREATE_AUTOMATION_TAG]: {
    encode: ({ request }: CreateAutomationTransaction): string => {
      return encodeFunctionData({
        abi: automationManagerABI,
        functionName: "createAutomation",
        args: [getCreateOnchainAutomationArgs(request)],
      });
    },
    decode: (data): MaybeDecoded<CreateAutomationTransaction> => {
      if (typeof data !== "string" || !isOfSelector(data, "createAutomation")) {
        return data;
      }
      const [requestData] = automationManagerInterface.decodeFunctionData(
        "createAutomation",
        data,
      );
      const {
        transaction,
        triggerResolverTree,
        moduleData: [modules, args],
        maxExecutions,
        deadline,
        approvers,
        feeToken,
      } = requestData;

      const request = {
        transaction: {
          to: transaction[0],
          data: transaction[1],
          value: transaction[2].toString(),
          operation: Number(transaction[3]),
        },
        triggerResolverTree: triggerResolverTree.map((node) => {
          return {
            logicType: Number(node.logicType),
            operand: {
              resolver: node.operand[0],
              resolverArgs: node.operand[1],
            },
            // children indexes return in bigint but zod validation expects them to be number
            childrenIndexes: node.childrenIndexes.map(
              (index) => +index.toString(),
            ),
          };
        }),
        moduleData: {
          modules,
          args,
        },
        maxExecutions,
        deadline,
        approvers,
        feeToken,
      };
      return {
        type: CREATE_AUTOMATION_TAG,
        request: AutomationRequestSchema.parse(request),
      };
    },
  },

  [CREATE_OFFCHAIN_AUTOMATION_TAG]: {
    encode: ({ request }: CreateOffchainAutomationTransaction): string => {
      return encodeFunctionData({
        abi: automationManagerABI,
        functionName: "createOffchainAutomation",
        args: [getCreateOffchainAutomationArgs(request)],
      });
    },
    decode: (data): MaybeDecoded<CreateOffchainAutomationTransaction> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "createOffchainAutomation")
      ) {
        return data;
      }
      const [requestData] = automationManagerInterface.decodeFunctionData(
        "createOffchainAutomation",
        data,
      );
      const {
        transactionGenerator,
        transactionArgs,
        resolverTreeArgs,
        offchainFunctionHash,
        moduleData: [modules, args],
        approvers,
        feeToken,
        maxExecutions,
        deadline,
      } = requestData;
      const request = {
        offchainFunctionHash,
        transactionGenerator,
        transactionArgs,
        maxExecutions,
        deadline,
        resolverTreeArgs: JSON.parse(resolverTreeArgs).map((node) => {
          return {
            logicType: node.logicType,
            operand: {
              resolver: node.operand.resolver,
              resolverArgs: node.operand.resolverArgs,
            },
            // children indexes return in bigint but zod validation expects them to be number
            childrenIndexes: node.childrenIndexes.map(
              (index) => +index.toString(),
            ),
          };
        }),
        moduleData: {
          modules,
          args,
        },
        approvers,
        feeToken,
      };
      return {
        type: CREATE_OFFCHAIN_AUTOMATION_TAG,
        request: OffchainAutomationRequestSchema.parse(request),
      };
    },
  },
  [PRECOMPUTE_OFFCHAIN_TASK_ID]: {
    encode: ({
      request,
      safeAddress,
    }: PrecomputeOffchainTaskIdTransaction): string => {
      return encodeFunctionData({
        abi: automationManagerABI,
        functionName: "getOffchainTaskId",
        args: [getCreateOffchainAutomationArgs(request), safeAddress],
      });
    },
    decode: (_data): MaybeDecoded<PrecomputeOffchainTaskIdTransaction> => {
      throw new Error("Not implemented");
    },
  },
  [PRECOMPUTE_ONCHAIN_TASK_ID]: {
    encode: ({
      request,
      safeAddress,
    }: PrecomputeOnchainTaskIdTransaction): string => {
      return encodeFunctionData({
        abi: automationManagerABI,
        functionName: "getOnchainTaskId",
        args: [getCreateOnchainAutomationArgs(request), safeAddress],
      });
    },
    decode: (_data): MaybeDecoded<PrecomputeOnchainTaskIdTransaction> => {
      throw new Error("Not implemented");
    },
  },
  [CANCEL_AUTOMATION_TAG]: {
    encode: ({
      safe,
      automationNonce,
      taskId,
    }: CancelAutomationTransaction): string => {
      return automationManagerInterface.encodeFunctionData("cancelAutomation", [
        safe,
        automationNonce,
        taskId,
      ]);
    },
    decode: (data): MaybeDecoded<CancelAutomationTransaction> => {
      if (typeof data !== "string" || !isOfSelector(data, "cancelAutomation")) {
        return data;
      }
      const [safe, automationNonce, taskId] =
        automationManagerInterface.decodeFunctionData("cancelAutomation", data);

      return {
        type: CANCEL_AUTOMATION_TAG,
        safe,
        automationNonce,
        taskId,
      };
    },
  },
  [PAUSE_AUTOMATION_TAG]: {
    encode: ({ safe, automationNonce }: PauseAutomationTransaction): string => {
      return automationManagerInterface.encodeFunctionData("pauseAutomation", [
        safe,
        automationNonce,
      ]);
    },
    decode: (data): MaybeDecoded<PauseAutomationTransaction> => {
      if (typeof data !== "string" || !isOfSelector(data, "pauseAutomation")) {
        return data;
      }
      const [safe, automationNonce] =
        automationManagerInterface.decodeFunctionData("pauseAutomation", data);

      return {
        type: PAUSE_AUTOMATION_TAG,
        safe,
        automationNonce,
      };
    },
  },
  [UNPAUSE_AUTOMATION_TAG]: {
    encode: ({
      safe,
      automationNonce,
    }: UnpauseAutomationTransaction): string => {
      return automationManagerInterface.encodeFunctionData(
        "unpauseAutomation",
        [safe, automationNonce],
      );
    },
    decode: (data): MaybeDecoded<UnpauseAutomationTransaction> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "unpauseAutomation")
      ) {
        return data;
      }
      const [safe, automationNonce] =
        automationManagerInterface.decodeFunctionData(
          "unpauseAutomation",
          data,
        );

      return {
        type: UNPAUSE_AUTOMATION_TAG,
        safe,
        automationNonce,
      };
    },
  },
};

export const encodeAutomationManagerAction = (
  change: AutomationManagerChange,
): string => {
  switch (change.type) {
    case CREATE_AUTOMATION_TAG:
      return ENCODERS[change.type].encode(change);
    case CREATE_OFFCHAIN_AUTOMATION_TAG:
      return ENCODERS[change.type].encode(change);
    case PRECOMPUTE_OFFCHAIN_TASK_ID:
      return ENCODERS[change.type].encode(change);
    case PRECOMPUTE_ONCHAIN_TASK_ID:
      return ENCODERS[change.type].encode(change);
    case CANCEL_AUTOMATION_TAG:
      return ENCODERS[change.type].encode(change);
    case PAUSE_AUTOMATION_TAG:
      return ENCODERS[change.type].encode(change);
    case UNPAUSE_AUTOMATION_TAG:
      return ENCODERS[change.type].encode(change);
  }
};

export const decodeCreateAutomationTransaction = (
  data: string,
): CreateAutomationTransaction | null => {
  const decoded = ENCODERS[CREATE_AUTOMATION_TAG].decode(data);
  if (typeof decoded === "string") {
    return null;
  }
  return decoded;
};

export const decodeCreateOffchainAutomationTransaction = (
  data: string,
): CreateOffchainAutomationTransaction | null => {
  const decoded = ENCODERS[CREATE_OFFCHAIN_AUTOMATION_TAG].decode(data);
  if (typeof decoded === "string") {
    return null;
  }
  return decoded;
};

export const decodeCancelAutomationTransaction = (
  data: string,
): CancelAutomationTransaction | null => {
  const decoded = ENCODERS[CANCEL_AUTOMATION_TAG].decode(data);
  if (typeof decoded === "string") {
    return null;
  }
  return decoded;
};

export const decodePauseAutomationTransaction = (
  data: string,
): PauseAutomationTransaction | null => {
  const decoded = ENCODERS[PAUSE_AUTOMATION_TAG].decode(data);
  if (typeof decoded === "string") {
    return null;
  }
  return decoded;
};

export const decodeUnpauseAutomationTransaction = (
  data: string,
): UnpauseAutomationTransaction | null => {
  const decoded = ENCODERS[UNPAUSE_AUTOMATION_TAG].decode(data);
  if (typeof decoded === "string") {
    return null;
  }
  return decoded;
};
