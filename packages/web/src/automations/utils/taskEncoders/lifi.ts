import {
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "../../transaction-builder/tasks-editor/tasks.types";
import {
  LIFI_TRANSACTION_GENERATOR,
  OffchainTransactionGenerator,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";

export const prepareLiFiSwapData = (task: TransactionBuilderTask) => {
  if (task.type !== TransactionBuilderTaskType.LiFiSwap) {
    throw new Error("Invalid task type for LiFi swap");
  }

  if (!task.data) throw new Error("Missing data for LiFi swap task");
  const inputToken = task.data.pay.asset;
  if (!inputToken) throw new Error("Missing input token");
  const inputAmount = task.data.pay.value;
  if (!inputAmount) throw new Error("Missing input amount");
  const outputToken = task.data.receive.asset;
  if (!outputToken) throw new Error("Missing output token");
  const toAddress = task.data.toAddress;
  if (!toAddress) throw new Error("Missing to address");
  const fromAddress = task.data.fromAddress;
  if (!fromAddress) throw new Error("Missing from address");
  const fromChain = task.data.pay.chain;
  if (!fromChain) throw new Error("Missing from chain");
  const toChain = task.data.receive.chain;
  if (!toChain) throw new Error("Missing to chain");
  const allowBridges = task.data.allowBridges;
  if (allowBridges.length === 0) throw new Error("Missing allowed bridges");
  const allowExchanges = task.data.allowExchanges;
  if (allowExchanges.length === 0) throw new Error("Missing allowed exchanges");
  const slippage = Number(task.data.slippage);
  if (isNaN(slippage) || slippage < 0 || slippage > 100)
    throw new Error("Invalid slippage");

  return {
    fromToken: inputToken.address,
    fromAmount: inputAmount.toString(),
    fromAddress,
    fromChain: fromChain.toString(),
    toToken: outputToken.address,
    toAddress,
    toChain: toChain.toString(),
    allowBridges,
    allowExchanges,
    order: task.data.priority,
    slippage: slippage / 100, // convert to range [0, 1]
  };
};

export const makeOffchainLiFiSwapTx = (
  task: TransactionBuilderTask,
): OffchainTransactionGenerator => {
  return {
    generator: LIFI_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(prepareLiFiSwapData(task)),
  };
};
