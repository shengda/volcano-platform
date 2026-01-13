import { SwapType, TransactionMetadata } from "../../../gql/generated/graphql";
import { parseDuration } from "../../../lib/utils";
import { getAddressFromAddressType } from "../../../utils/addresses";
import {
  TransactionBuilderSmartContractTask,
  TransactionBuilderTaskType,
  TransactionBuilderTransferTask,
  TransactionBuilderTask,
  TransactionBuilderSwapTask,
  isSwapTask,
} from "../../transaction-builder/tasks-editor/tasks.types";
import {
  CompileTxBuilderRequestProps,
  CompileTxBuilderRequestReturn,
  NotReadyToCompileResult,
  ReadyToCompileResult,
  TBuilderTxType,
  TxBuilderReadyCheckProps,
} from "../../types";
import {
  hasOffchainTask,
  createOffchainAutomationRequest,
  createOnchainAutomationRequest,
} from "../automation";
import { makeSplitterTx } from "../taskEncoders/splitter";
import { makeOffchainCollatManagementTx } from "./collatManagement";
import { makeLendingTx } from "./lending";
import { makeOffchainLiFiSwapTx } from "./lifi";
import {
  compileRemovePositionTasks,
  compileSimpleRemovePositionTasks,
} from "./removePosition";
import { makeOffchainZeroExSwapTx } from "./zeroEx";
import { unreachable } from "@fountain/common/src/Assert";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  getProvider,
  Tx,
  NATIVE_CURRENCY_ADDRESS,
  Operation,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ERC20__factory } from "@fountain/solidity";
import {
  BATCH_TRANSACTION_GENERATOR,
  OffchainTransactionGenerator,
  SIMPLE_TRANSACTION_GENERATOR,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import BN from "bignumber.js";
import { encodeMulti, OperationType } from "ethers-multisend";
import { encodeFunctionData, erc20Abi, isHex } from "viem";

const makeTransferTx = (task: TransactionBuilderTransferTask): Tx => {
  if (!task.data) throw new Error("Missing data for transfer task");
  const recipient = getAddressFromAddressType(task.data.recipient);
  if (!recipient) throw new Error("Missing recipient address");
  const recipientAddress = Address.ofStringOrThrow(recipient);

  // native token transfer
  if (task.data.token.address === NATIVE_CURRENCY_ADDRESS) {
    return {
      data: "0x",
      to: recipientAddress,
      operation: Operation.Call,
      value: task.data.amountBN.toString(),
    };
  }

  // erc20 transfer
  return {
    to: Address.ofStringOrThrow(task.data.token.address),
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: [recipientAddress, task.data.amountBN],
    }),
    value: "0",
    operation: Operation.Call,
  };
};

const makeSmartContractTx = (task: TransactionBuilderSmartContractTask): Tx => {
  if (!task.data) throw new Error("Missing data for smart contract task");
  const contractAddress = Address.ofStringOrThrow(task.data.contractAddress);
  const isValidCallData =
    isHex(task.data.callData) && task.data.callData.length % 2 === 0;
  if (!isValidCallData) throw new Error("Invalid call data");
  return {
    to: contractAddress,
    data: task.data.callData,
    value: task.data.value.toString(),
    operation: task.data.operation,
  };
};

// Offchain transaction generators

// Transfer, Smart Contract and Uniswap offchain transactions
// are delegated to the onchain transaction generators

const makeOffchainTransferTx = (
  task: TransactionBuilderTransferTask,
): OffchainTransactionGenerator => {
  const tx = makeTransferTx(task);
  return {
    generator: SIMPLE_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(tx),
  };
};

const makeOffchainSmartContractTx = (
  task: TransactionBuilderSmartContractTask,
): OffchainTransactionGenerator => {
  return {
    generator: SIMPLE_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(makeSmartContractTx(task)),
  };
};

const makeOffchainTxGeneratorFromTask = async (
  chainId: ChainId,
  tx: TransactionBuilderTask,
): Promise<{ genedTx: OffchainTransactionGenerator; type: TBuilderTxType }> => {
  switch (tx.type) {
    case TransactionBuilderTaskType.Transfer:
      return { genedTx: makeOffchainTransferTx(tx), type: "transfer" };
    case TransactionBuilderTaskType.SmartContract:
      return {
        genedTx: makeOffchainSmartContractTx(tx),
        type: "smartcontract",
      };
    case TransactionBuilderTaskType.LiFiSwap:
      return { genedTx: makeOffchainLiFiSwapTx(tx), type: "swap" };
    case TransactionBuilderTaskType.CollateralManager:
      return {
        genedTx: await makeOffchainCollatManagementTx(chainId, tx),
        type: "smartcontract",
      };
    case TransactionBuilderTaskType.ZeroEx:
      return { genedTx: makeOffchainZeroExSwapTx(chainId, tx), type: "swap" };

    default:
      throw new Error("Task not supported for offchain automation");
  }
};

export const makeOffchainTxGeneratorFromTasks = async (
  chainId: ChainId,
  tasks: TransactionBuilderTask[],
): Promise<{ genedTx: OffchainTransactionGenerator; type: TBuilderTxType }> => {
  if (tasks.length === 0) throw new Error("No tasks selected");

  // if only one task, we dont need to use batch transactions
  if (tasks.length === 1) {
    const [task] = tasks;
    // this wont happen, just for type safety
    if (!task) throw new Error("No task selected");
    return await makeOffchainTxGeneratorFromTask(chainId, task);
  }

  const args = await Promise.all(
    tasks.map(async (task) => {
      const { genedTx } = await makeOffchainTxGeneratorFromTask(chainId, task);
      return genedTx;
    }),
  );

  return {
    genedTx: {
      generator: BATCH_TRANSACTION_GENERATOR,
      transactionArgs: JSON.stringify(args),
    },
    type: "batch",
  };
};

const makeTxFromTask = async ({
  tx,
  safeAddress,
  chainId,
  isInstant,
}: {
  tx: TransactionBuilderTask;
  safeAddress: Address | undefined;
  chainId: ChainId;
  isInstant: boolean;
}): Promise<{ tx: Tx; type: TBuilderTxType }> => {
  switch (tx.type) {
    case TransactionBuilderTaskType.Transfer:
      return { tx: makeTransferTx(tx), type: "transfer" };
    case TransactionBuilderTaskType.SmartContract:
      return { tx: makeSmartContractTx(tx), type: "smartcontract" };
    case TransactionBuilderTaskType.Splitter:
      return {
        tx: await makeSplitterTx({ task: tx, safeAddress, chainId, isInstant }),
        type: "smartcontract",
      };
    case TransactionBuilderTaskType.RemovePosition:
      return {
        tx: await compileSimpleRemovePositionTasks({ chainId, task: tx }),
        type: "smartcontract",
      };
    case TransactionBuilderTaskType.Lending:
      return {
        tx: makeLendingTx({ chainId, onBehalfOf: safeAddress, task: tx }),
        type: "smartcontract",
      };
    default:
      throw new Error("Task not supported yet");
  }
};

export const makeTxFromTasks = async ({
  tasks,
  safeAddress,
  chainId,
  isInstant,
}: {
  tasks: TransactionBuilderTask[];
  safeAddress?: Address;
  chainId: ChainId;
  isInstant: boolean;
}): Promise<{ tx: Tx; type: TBuilderTxType }> => {
  if (tasks.length === 0) throw new Error("No tasks selected");

  // if only one task, we dont need to use MultiSend
  if (tasks.length === 1) {
    const [task] = tasks;
    // this wont happen, just for type safety
    if (!task) throw new Error("No task selected");
    return await makeTxFromTask({ tx: task, safeAddress, chainId, isInstant });
  }

  const multiEncoded = encodeMulti(
    await Promise.all(
      tasks.map(async (task) => {
        const preppedData = (
          await makeTxFromTask({ tx: task, safeAddress, chainId, isInstant })
        ).tx;
        return {
          ...preppedData,
          operation:
            preppedData.operation === Operation.DelegateCall
              ? OperationType.DelegateCall
              : OperationType.Call,
        };
      }),
    ),
  );

  return {
    tx: {
      to: Address.ofStringOrThrow(multiEncoded.to),
      data: multiEncoded.data,
      value: multiEncoded.value,
      operation:
        multiEncoded.operation === OperationType.DelegateCall
          ? Operation.DelegateCall
          : Operation.Call,
    },
    type: "batch",
  };
};

export const isReadyToCompileTxBuilderRequest = ({
  walletClient,
  safe,
  chainId,
  tasks,
  noTriggersSelected,
  schedule,
  name,
  isTemplate,
}: TxBuilderReadyCheckProps):
  | ReadyToCompileResult
  | NotReadyToCompileResult => {
  if (isTemplate) {
    if (!chainId) {
      return { error: "Please select a network", type: "not_ready" };
    }
  } else {
    if (!walletClient) {
      return { error: "Please connect your wallet", type: "not_ready" };
    }
    if (!safe || !chainId) {
      return { error: "Please select a safe", type: "not_ready" };
    }
  }

  if (!tasks.length || !tasks.some((task) => !!task.data)) {
    return { error: "Please add at least one task", type: "not_ready" };
  }

  if (noTriggersSelected) {
    return { error: "Please select a trigger", type: "not_ready" };
  }

  if (schedule.type === "automation") {
    const timeDuration = parseDuration(schedule.intervalInMs);

    let isValid = true;

    if (Math.max(...Object.values(timeDuration)) <= 0) isValid = false;
    if (
      !!schedule.startTimeInMs &&
      !!schedule.endTimeInMs &&
      schedule.endTimeInMs < schedule.startTimeInMs
    )
      isValid = false;

    if (!isValid)
      return { error: "Please select a valid interval", type: "not_ready" };
  }

  if (["hypernative", "automation"].includes(schedule.type)) {
    if (!name) {
      return { error: "Please add automation name", type: "not_ready" };
    }
  }

  return {
    type: "ready",
    chainId,
    safe,
    walletClient,
    tasks,
    error: undefined,
  };
};

export const compileTxBuilderRequest = async ({
  walletClient,
  safe,
  chainId,
  triggersTreeFlatten,
  tasks,
  schedule,
  approvers,
  lazyGenTransaction,
  automationName,
  isTemplate,
}: CompileTxBuilderRequestProps): Promise<CompileTxBuilderRequestReturn> => {
  try {
    const readyResult = isReadyToCompileTxBuilderRequest({
      walletClient,
      safe,
      chainId,
      noTriggersSelected: triggersTreeFlatten.type === "never",
      tasks,
      schedule,
      name: automationName,
      isTemplate,
    });
    if (readyResult.type === "not_ready") {
      return {
        error: readyResult.error,
      };
    }

    if (schedule.type === "hypernative") {
      // when its hypernative, then we need to wrap up the request to create offchain automation
      const zerothTask = tasks.length === 1 ? tasks?.[0] : undefined;
      if (zerothTask?.type !== TransactionBuilderTaskType.RemovePosition) {
        throw new Error(
          "Only one task (remove position) is supported for hypernative",
        );
      }

      const safeIntents = await compileRemovePositionTasks({
        automationName: requireNotNullish(automationName),
        safeAddress: requireNotNullish(safe).safeAddress,
        chainId: readyResult.chainId,
        task: zerothTask,
      });

      return {
        hypernativeIntents: safeIntents,
        txType: "smartcontract",
      };
    }

    if (schedule.type === "instant") {
      // if off chain generate off chain
      if (hasOffchainTask(tasks)) {
        const result = await makeOffchainTxGeneratorFromTasks(
          readyResult.chainId,
          tasks,
        );
        const provider = getProvider(readyResult.chainId);
        if (!provider) {
          throw new Error("Provider not found");
        }
        const generatedTx = await lazyGenTransaction?.({
          variables: {
            input: {
              args: result.genedTx.transactionArgs,
              safeAddress: requireNotNullish(safe).safeAddress,
              generator: result.genedTx.generator,
              chainId: readyResult.chainId,
            },
          },
        });
        if (!generatedTx || !generatedTx.data?.generateTransactionFromArgs) {
          throw new Error("Failed to generate transaction");
        }
        const transactionData = {
          to: generatedTx.data.generateTransactionFromArgs.to,
          value: generatedTx.data.generateTransactionFromArgs.value.toString(),
          data: generatedTx.data.generateTransactionFromArgs.data,
          operation: generatedTx.data.generateTransactionFromArgs.operation,
        };
        return {
          instantTransaction: transactionData,
          txType: result.type,
        };
      }

      // if onchain, generate onchain
      const result = await makeTxFromTasks({
        tasks,
        safeAddress: requireNotNullish(safe).safeAddress,
        chainId: readyResult.chainId,
        isInstant: true,
      });

      return {
        instantTransaction: result.tx,
        txType: result.type,
      };
    }

    if (
      triggersTreeFlatten.type === "offchain" ||
      (triggersTreeFlatten.type === "none" && hasOffchainTask(tasks))
    ) {
      return {
        automationRequest: {
          type: "offchain",
          data: await createOffchainAutomationRequest({
            chainId: readyResult.chainId,
            resolvers: triggersTreeFlatten.nodes,
            tasks,
            schedule,
            approvers,
          }),
        },
      };
    }

    return {
      automationRequest: {
        type: "onchain",
        data: await createOnchainAutomationRequest({
          chainId: readyResult.chainId,
          resolvers: triggersTreeFlatten.nodes,
          tasks,
          schedule,
          approvers,
          safeAddress: requireNotNullish(safe).safeAddress,
        }),
      },
    };
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn(e);
    return {
      automationRequest: undefined,
      error: "Something unexpected happened",
    };
  }
};

export const prepareSwapTaskMetadata = async ({
  tasks,
  safeAddress,
  chainId,
}: {
  tasks: TransactionBuilderTask[];
  safeAddress: Address;
  chainId: ChainId;
}): Promise<TransactionMetadata | undefined> => {
  // TODO: add support for batch transactions metadata
  // It may require introduction of new transaction type: batch
  // instead of using smart contract type for batch transactions.
  if (tasks.length !== 1) return undefined;

  const task = requireNotNullish(tasks[0]);

  if (!isSwapTask(task)) return undefined;

  let swapMetadata: TransactionMetadata["swap"];

  let payValue;
  if (task.data?.pay.unit === "percentage") {
    const tokenAddy = task.data?.pay.asset?.address;
    const provider = getProvider(chainId);
    if (provider) {
      let totalValue;
      if (tokenAddy === NATIVE_CURRENCY_ADDRESS) {
        totalValue = await provider.getBalance(safeAddress, chainId);
      } else {
        const tokenInterface = ERC20__factory.connect(
          task.data?.pay.asset?.address ?? "",
          getProvider(chainId),
        );
        totalValue = await tokenInterface.balanceOf(safeAddress);
      }
      const multipler = 1e10;
      payValue = new BN(totalValue)
        .multipliedBy(
          new BN((Number(task.data.pay.value) / 100) * multipler).div(
            multipler,
          ),
        )
        .toFixed(0);
    }
  } else {
    payValue = task.data?.pay.value;
  }

  switch (task.type) {
    case TransactionBuilderTaskType.ZeroEx:
      swapMetadata = {
        type:
          task.type === TransactionBuilderTaskType.ZeroEx
            ? SwapType.ZeroEx
            : SwapType.Uniswap,

        sellAmount: payValue ?? 0n,
        buyAmount:
          task.data?.receive.unit === "absolute"
            ? BigInt(requireNotNullish(task.data?.receive.value))
            : undefined,
        sellToken: Address.ofStringOrThrow(task.data?.pay.asset?.address ?? ""),
        buyToken: Address.ofStringOrThrow(
          task.data?.receive.asset?.address ?? "",
        ),
        recipient: safeAddress,
      };
      break;
    case TransactionBuilderTaskType.LiFiSwap:
      swapMetadata = {
        type: SwapType.LiFi,

        sellAmount: payValue ?? 0n,
        buyAmount:
          task.data?.receive.unit === "absolute"
            ? BigInt(requireNotNullish(task.data?.receive.value))
            : undefined,
        sellToken: Address.ofStringOrThrow(task.data?.pay.asset?.address ?? ""),
        buyToken: Address.ofStringOrThrow(
          task.data?.receive.asset?.address ?? "",
        ),
        recipient: Address.ofStringOrThrow(task.data?.toAddress ?? ""),
      };
      break;
    default:
      return unreachable(task);
  }

  return {
    swap: swapMetadata,
  };
};

export const prepSwapTask = ({
  task,
  delegateAddress,
  safeId,
}: {
  task: TransactionBuilderSwapTask;
  delegateAddress: Address | undefined;
  safeId: string | undefined;
}) => {
  if (
    !task ||
    !task.data ||
    !task.data.pay ||
    !task.data.receive ||
    task.data?.pay.value === undefined ||
    task.data?.receive.value === undefined ||
    task.data.pay.unit !== "absolute" ||
    !delegateAddress ||
    !safeId
  ) {
    // TODO: Do this properly
    return undefined;
  }
  return {
    delegateAddress,
    safeId,
    sellToken: task.data?.pay.asset?.address as Address,
    buyToken: task.data?.receive.asset?.address as Address,
    sellAmount: BigInt(task.data?.pay.value),
    buyAmount: BigInt(task.data?.receive.value),
  };
};

export const prepTransferTask = ({
  task,
  delegateAddress,
  safeId,
}: {
  task: TransactionBuilderTransferTask;
  delegateAddress: Address | undefined;
  safeId: string | undefined;
}) => {
  const extractedAddress =
    task?.data?.recipient !== undefined
      ? getAddressFromAddressType(task.data.recipient)
      : undefined;

  if (
    !task ||
    !task.data ||
    !delegateAddress ||
    !safeId ||
    !task.data.token.address ||
    !extractedAddress
  ) {
    return undefined;
  }
  return {
    delegateAddress,
    safeId,
    contractAddress: Address.ofStringOrThrow(task.data.token.address),
    amount: task.data.amountBN,
    toAddress: Address.ofStringOrThrow(extractedAddress),
  };
};
export const prepSmartContractTask = ({
  task,
  delegateAddress,
  safeId,
}: {
  task: TransactionBuilderSmartContractTask;
  delegateAddress: Address | undefined;
  safeId: string | undefined;
}) => {
  if (
    !task ||
    !task.data ||
    !task.data.contractAddress ||
    !delegateAddress ||
    !safeId
  ) {
    return undefined;
  }
  return {
    delegateAddress,
    safeId,
    to: task.data.contractAddress as Address,
    value: task.data.value,
    data: task.data.callData,
  };
};
