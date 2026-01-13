import { TransactionBuilderLendingTask } from "../../transaction-builder/tasks-editor/tasks.types";
import { AAVE_V3_POOL_ABI } from "../constants";
import {
  Tx,
  Operation,
  getContractAddress,
  NATIVE_CURRENCY_ADDRESS,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ERC20__factory } from "@fountain/solidity";
import { Interface } from "ethers";
import { encodeMulti } from "ethers-multisend";

const WETH_ABI = ["function deposit() external payable"];

const prepareSupplyToPoolTxs = ({
  poolAddress,
  amount,
  tokenAddress,
  onBehalfOf,
}: {
  poolAddress: Address;
  tokenAddress: Address;
  amount: string;
  onBehalfOf: Address;
}) => {
  const lendingIface = new Interface(AAVE_V3_POOL_ABI);
  const approveData = ERC20__factory.createInterface().encodeFunctionData(
    "approve",
    [poolAddress, amount],
  );
  const approveTx = {
    to: tokenAddress,
    data: approveData,
    value: "0",
    operation: 0,
  };

  const depositData = lendingIface.encodeFunctionData("supply", [
    tokenAddress,
    amount,
    onBehalfOf,
    0,
  ]);

  const depositWethTx = {
    to: poolAddress,
    data: depositData,
    value: "0",
    operation: 0,
  };

  return [approveTx, depositWethTx];
};

const supplyEthToPool = ({
  chainId,
  poolAddress,
  amount,
  onBehalfOf,
}: {
  chainId: ChainId;
  poolAddress: Address;
  amount: string;
  onBehalfOf: Address;
}): Tx => {
  // first convert eth to weth
  const wethAddress = getContractAddress(chainId, "weth");
  const wethIface = new Interface(WETH_ABI);

  const ethToWethTx = {
    to: wethAddress,
    data: wethIface.encodeFunctionData("deposit", []),
    value: amount,
    operation: 0,
  };

  const approveAndSupplyTxs = prepareSupplyToPoolTxs({
    poolAddress,
    tokenAddress: wethAddress,
    amount,
    onBehalfOf,
  });

  const multisendTx = encodeMulti([ethToWethTx, ...approveAndSupplyTxs]);

  return {
    to: Address.ofStringOrThrow(multisendTx.to),
    data: multisendTx.data,
    value: amount,
    operation: 1,
  };
};

export const makeLendingTx = ({
  chainId,
  onBehalfOf,
  task,
}: {
  chainId: ChainId;
  onBehalfOf: Address | undefined;
  task: TransactionBuilderLendingTask;
}): Tx => {
  if (!task.data) throw new Error("Missing data for deposit/withdraw task");

  if (!onBehalfOf)
    throw new Error(
      "Must provide onBehalfOf address (templates are not supported)",
    );

  let poolAddress: Address;

  switch (task.data.poolType) {
    case "aave_v3":
      poolAddress = getContractAddress(chainId, "aaveV3Pool");
      break;
    default:
      throw new Error("Invalid pool type for deposit/withdraw task");
  }
  const iface = new Interface(AAVE_V3_POOL_ABI);
  if (task.data.action === "withdraw") {
    const withdrawData = iface.encodeFunctionData("withdraw", [
      task.data.token.address,
      task.data.amountBN,
      onBehalfOf,
    ]);
    return {
      to: poolAddress,
      data: withdrawData,
      value: "0",
      operation: Operation.Call,
    };
  } else if (task.data.action === "deposit") {
    if (task.data.token.address === NATIVE_CURRENCY_ADDRESS) {
      const supplyEthToPoolTx = supplyEthToPool({
        chainId,
        poolAddress,
        amount: task.data.amountBN.toString(),
        onBehalfOf,
      });
      return supplyEthToPoolTx;
    }
    const approveAndSupplyTxs = prepareSupplyToPoolTxs({
      poolAddress,
      tokenAddress: Address.ofStringOrThrow(task.data.token.address),
      amount: task.data.amountBN.toString(),
      onBehalfOf,
    });
    const multisendTx = encodeMulti(approveAndSupplyTxs);
    return {
      to: Address.ofStringOrThrow(multisendTx.to),
      data: multisendTx.data,
      value: "0",
      operation: Operation.DelegateCall,
    };
  } else if (task.data.action === "borrow") {
    // TODO does this work for eth
    const borrowData = iface.encodeFunctionData("borrow", [
      task.data.token.address,
      task.data.amountBN,
      2,
      0,
      onBehalfOf,
    ]);
    return {
      to: poolAddress,
      data: borrowData,
      value: "0",
      operation: Operation.Call,
    };
  } else {
    throw new Error("Invalid action for deposit/withdraw task");
  }
};
