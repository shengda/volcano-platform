import { LiFiSwapDataType } from "../../../transactions/components/swaps/SwapLifi";
import { ZeroExSwapDataType } from "../../../transactions/components/swaps/SwapZeroEx";
import { AddressType } from "../../../utils/addresses";
import {
  Operation,
  SupportedCollateralManagerProtocols,
} from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { AcceptedHealthFactor } from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { HealthFactorActOn } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";

// how to add new task
// In tasks.types.ts, add a new type to TransactionBuilderTask
// add the taskform in TaskEditor.tsx (selection option, actual task form, task preview)
// add the task encoder in utils/taskEncoders
// add the task decoder in utils/taskDecoders
type TransferData = {
  recipient: AddressType;
  token: TokenBasicInfo;
  amountBN: bigint;
};

export type SupportedRemovePositionProtocols = "Curve" | "Uniswap";
export type RemovePositionType = "simple" | "hack" | "depeg";

export type DepegMonitorConfig = {
  percentageDepeg: number | undefined; // undefinable so we can remove it completely in the UI while editing
  swapPercentage: number | undefined; // undefinable so we can remove it completely in the UI while editing
};

export type TWAPSettings = {
  executions: number;
  intervalInMs: number;
};

type AbstractUniswapRemovePositionData = {
  poolAddress: Address;
  tokenToLiquidate: TokenBasicInfo | undefined;
  tokenToConvertInto: TokenBasicInfo | undefined;
  protocol: "Uniswap";
  type: RemovePositionType;
  percentageRemoval: number | undefined;
  twapSettings: TWAPSettings | undefined;
};
type AbstractCurveRemovePositionData = {
  protocol: "Curve";
  poolAddress: Address;
  tokenToLiquidate: TokenBasicInfo | undefined;
  tokenToConvertInto: TokenBasicInfo | undefined;
  type: RemovePositionType;
  percentageRemoval: number | undefined;
  twapSettings: TWAPSettings | undefined;
};

export type AdjustHealthFactorOption =
  | "adjustCollat"
  | "adjustBorrow"
  | "maintain";

export const HF_OPTION_TO_CLEAN: Record<
  HealthFactorActOn,
  Record<AdjustHealthFactorOption, string>
> = {
  undercollat: {
    adjustCollat: "Increase collateral",
    adjustBorrow: "Borrow less (coming soon)",
    maintain: "Maintain/do nothing (coming soon)",
  },
  overcollat: {
    adjustCollat: "Reduce collateral",
    adjustBorrow: "Borrow more (coming soon)",
    maintain: "Maintain/do nothing (coming soon)",
  },
};

export type CollatPool = {
  type: "curve" | "uniswap";
  poolAddress: Address | undefined;
};

export type CollateralManagerData = {
  protocol: SupportedCollateralManagerProtocols;
  targetHealthFactor: number;
  collateralToken: TokenBasicInfo | undefined;
  debtToken: TokenBasicInfo | undefined;
  overCollatOption: AdjustHealthFactorOption;
  underCollatOption: AdjustHealthFactorOption;
  overCollatPool: CollatPool | undefined;
  underCollatPool: CollatPool | undefined;
};

type AbstractRemovePositionData =
  | AbstractUniswapRemovePositionData
  | AbstractCurveRemovePositionData;

export type SimpleRemovePositionData = AbstractRemovePositionData & {
  type: "simple";
  tokenToLiquidate?: undefined;
  tokenToConvertInto?: undefined;
  twapSettings?: undefined;
  depegConfigs?: undefined;
  percentageRemoval: number;
};
export type HackRemovePositionData = AbstractRemovePositionData & {
  type: "hack";
  tokenToLiquidate: TokenBasicInfo;
  tokenToConvertInto: TokenBasicInfo;
  twapSettings: TWAPSettings;
  depegConfigs?: undefined;
  percentageRemoval: number;
};
export type DepegRemovePositionData = AbstractRemovePositionData & {
  type: "depeg";
  tokenToLiquidate: TokenBasicInfo;
  tokenToConvertInto: TokenBasicInfo;
  twapSettings: TWAPSettings;
  depegConfigs: DepegMonitorConfig[];
  percentageRemoval: undefined;
};
export type RemovePositionData =
  | SimpleRemovePositionData
  | HackRemovePositionData
  | DepegRemovePositionData;

type SmartContractCallData = {
  contractAddress: Address;
  callData: `0x${string}`;
  value: bigint;
  operation: Operation;
};

export enum TransactionBuilderTaskType {
  Transfer = "transfer",
  Lending = "lending",
  LiFiSwap = "lifi-swap",
  ZeroEx = "zero-ex",
  SmartContract = "smart-contract",
  RemovePosition = "remove-position",
  CollateralManager = "collateral-manager",
  Splitter = "splitter",
}

export const SWAP_TASK_TYPES = [
  TransactionBuilderTaskType.LiFiSwap,
  TransactionBuilderTaskType.ZeroEx,
];

export type TransactionBuilderCollateralManagerTask = {
  id: string; // a randomly generated unique identifier mainly for react to keep track of the task
  type: TransactionBuilderTaskType.CollateralManager;
  data?: CollateralManagerData;
};

// high likelihood this will be reused in non-transaction builder features later
export type TransactionBuilderTransferTask = {
  id: string; // a randomly generated unique identifier mainly for react to keep track of the task
  type: TransactionBuilderTaskType.Transfer;
  data?: TransferData;
};

export type LendingAction = "deposit" | "withdraw" | "borrow";
export type LendingData = {
  poolType: AcceptedHealthFactor;
  action: LendingAction;
  token: TokenBasicInfo;
  amountBN: bigint;
};

export type TransactionBuilderLendingTask = {
  id: string; // a randomly generated unique identifier mainly for react to keep track of the task
  type: TransactionBuilderTaskType.Lending;
  data?: LendingData;
};

export type SplitterIndividualRecipient = {
  recipient: AddressType;
  transferAmount: SplitterValueInput;
  transactionCharge: SplitterValueInput;
  carryCharge: SplitterValueInput;
  token: TokenBasicInfo;
};

export type SplitterValueInput = {
  value: string;
  type: "percentage" | "raw" | "fraction";
};

export type TransactionBuilderSplitterTask = {
  id: string; // a randomly generated unique identifier mainly for react to keep track of the task
  type: TransactionBuilderTaskType.Splitter;
  data?: SplitterIndividualRecipient[];
};

export type TransactionBuilderSmartContractTask = {
  id: string;
  type: TransactionBuilderTaskType.SmartContract;
  data?: SmartContractCallData;
};

export type TransactionBuilderZeroExSwapTask = {
  id: string;
  type: TransactionBuilderTaskType.ZeroEx;
  data?: ZeroExSwapDataType;
};

export type TransactionBuilderLiFiSwapTask = {
  id: string;
  type: TransactionBuilderTaskType.LiFiSwap;
  data?: LiFiSwapDataType;
};

export type TransactionBuilderRemovePositionTask = {
  id: string; // a randomly generated unique identifier mainly for react to keep track of the task
  type: TransactionBuilderTaskType.RemovePosition;
  data?: RemovePositionData;
};

export type TransactionBuilderSwapTask =
  | TransactionBuilderLiFiSwapTask
  | TransactionBuilderZeroExSwapTask;

export type TransactionBuilderTask =
  | TransactionBuilderTransferTask
  | TransactionBuilderSplitterTask
  | TransactionBuilderCollateralManagerTask
  | TransactionBuilderSmartContractTask
  | TransactionBuilderSwapTask
  | TransactionBuilderRemovePositionTask
  | TransactionBuilderLendingTask;

export const isSwapTask = (
  task: TransactionBuilderTask,
): task is TransactionBuilderSwapTask => {
  return SWAP_TASK_TYPES.includes(task.type);
};

export const DELEGATE_TASK_TYPES = [
  TransactionBuilderTaskType.Transfer,
  TransactionBuilderTaskType.SmartContract,
  TransactionBuilderTaskType.ZeroEx,
];

export const canTaskBeExecutedAsDelegate = (
  task: TransactionBuilderTask,
): boolean => {
  return DELEGATE_TASK_TYPES.includes(task.type);
};

export const canTasksBeExecutedAsDelegate = (
  tasks: TransactionBuilderTask[],
): boolean => {
  // We don't support proofs for batch swaps
  const countSwaps = tasks.filter(isSwapTask).length;
  return tasks.every(canTaskBeExecutedAsDelegate) && countSwaps <= 1;
};
