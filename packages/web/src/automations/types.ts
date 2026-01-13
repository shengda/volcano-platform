import {
  CompactSafeFieldsFragment,
  Exact,
  GenerateTransactionFromArgsQuery,
  GenerateTransactionInput,
  TransactionStatus,
} from "../gql/generated/graphql";
import { AddressType } from "../utils/addresses";
import { ScheduleSettings } from "./transaction-builder/ScheduleEditor";
import { TransactionBuilderTask } from "./transaction-builder/tasks-editor/tasks.types";
import { LazyQueryExecFunction } from "@apollo/client";
import { StaticIntentSafeIntent, Tx } from "@fountain/protocol-sdk";
import {
  AutomationRequest,
  OffchainAutomationRequest,
  OnchainResolverNode,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { OffchainResolverNode } from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { UseWalletClientReturnType } from "wagmi";

export type IncludedAutomationState = "active" | "inactive" | "all";

export interface ChainIdAndSafeAddresses {
  chainId: string;
  safeAddresses: Address[];
}

export interface SafeIntentWithName {
  safeIntent: StaticIntentSafeIntent;
  name: string;
}

export type FlatTriggersTree = (
  | {
      type: "offchain";
      nodes: OffchainResolverNode[];
    }
  | {
      type: "onchain";
      nodes: OnchainResolverNode[];
    }
  | {
      type: "instant";
      nodes: never[];
    }
  | {
      type: "never";
      nodes: never[];
    }
  | {
      type: "none";
      nodes: never[];
    }
) & {
  error?: string;
};

export type CreateAutomationRequest =
  | {
      type: "onchain";
      data: AutomationRequest;
    }
  | {
      type: "offchain";
      data: OffchainAutomationRequest;
    };

export type TBuilderTxType = "batch" | "smartcontract" | "transfer" | "swap";

type InstantTx = {
  instantTransaction: Tx;
  hypernativeIntents?: undefined;
  txType: TBuilderTxType;
  automationRequest?: undefined;
  error?: undefined;
};

type HypernativeIntent = {
  hypernativeIntents: SafeIntentWithName[];
  instantTransaction?: undefined;
  txType: TBuilderTxType;
  automationRequest?: undefined;
  error?: undefined;
};

type AutomationTx = {
  automationRequest: CreateAutomationRequest;
  hypernativeIntents?: undefined;
  instantTransaction?: undefined;
  txType?: undefined;
  error?: undefined;
};

type ErrorTx = {
  error: string;
  instantTransaction?: undefined;
  hypernativeIntents?: undefined;
  txType?: undefined;
  automationRequest?: undefined;
};

export type CompileTxBuilderRequestReturn =
  | InstantTx
  | AutomationTx
  | ErrorTx
  | HypernativeIntent;

export type ReadyToCompileResult = {
  type: "ready";
  chainId: ChainId;
  safe: CompactSafeFieldsFragment | undefined;
  walletClient: UseWalletClientReturnType["data"];
  tasks: TransactionBuilderTask[];
  error: undefined;
};

export type NotReadyToCompileResult = {
  type: "not_ready";
  error: string;
};

export type TxBuilderCheckProps = {
  name?: string;
  walletClient?: UseWalletClientReturnType["data"];
  safe?: CompactSafeFieldsFragment | undefined;
  chainId: ChainId | undefined;
  tasks: TransactionBuilderTask[];
  schedule: ScheduleSettings;
  isTemplate?: boolean;
};
export type TxBuilderReadyCheckProps = TxBuilderCheckProps & {
  noTriggersSelected: boolean;
};
export type CompileTxBuilderRequestProps = TxBuilderCheckProps & {
  triggersTreeFlatten: FlatTriggersTree; // must be passed into the compile
  automationName?: string;
  schedule: ScheduleSettings;
  approvers: AddressType[];
  lazyGenTransaction:
    | LazyQueryExecFunction<
        GenerateTransactionFromArgsQuery,
        Exact<{
          input: GenerateTransactionInput;
        }>
      >
    | undefined;
};

export type AutomationExecutionTransaction = {
  __typename: "AutomationExecution";
  transactionIndex: string;
  status: TransactionStatus;
  safeTxHash: string;
  createdAt: Date;
  safe: {
    __typename?: "Safe";
    safeId: string;
    name: string;
    safeAddress: Address;
    approvalThreshold: number;
    chainId: ChainId;
  };
  createdBy: {
    __typename?: "Safe";
    address: string;
    firstName: string;
    lastName: string;
    email: undefined;
  };
  executionDetails: undefined;
};
