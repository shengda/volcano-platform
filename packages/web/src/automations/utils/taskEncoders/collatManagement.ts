import {
  TransactionBuilderTaskType,
  TransactionBuilderTask,
} from "../../transaction-builder/tasks-editor/tasks.types";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { getContractAddress, getProviderOrThrow } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { IStableSwap__factory } from "@fountain/solidity";
import {
  COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR,
  COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR,
  CollatManagement,
  CollatManagementRemovePosition,
  HealthFactorActOn,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";

export const makeOffchainCollatManagementTx = async (
  chainId: ChainId,
  task: TransactionBuilderTask,
) => {
  if (task.type !== TransactionBuilderTaskType.CollateralManager) {
    throw new Error("Invalid task type for Collateral Management");
  }
  if (!task.data) {
    throw new Error("No data for CollatManagement task");
  }

  const protocol = task.data.protocol;

  let poolAddress: Address;
  let oracleAddress: Address;
  switch (protocol) {
    case "aave_v3":
      poolAddress = getContractAddress(chainId, "aaveV3Pool");
      oracleAddress = getContractAddress(chainId, "aaveV3Oracle");
      break;
    default:
      throw new Error("Invalid protocol for CollatManagement task");
  }
  // if we are going to be playing with either positions
  if (task.data.overCollatPool || task.data.underCollatPool) {
    const positionPoolAddress =
      task.data.underCollatPool?.poolAddress ??
      task.data.overCollatPool?.poolAddress;
    if (!positionPoolAddress) {
      throw new Error("No position pool address for CollatManagement task");
    }
    const positionProtocol =
      task.data.underCollatPool?.type ?? task.data.overCollatPool?.type;
    if (positionProtocol !== "curve") {
      throw new Error("Invalid position protocol for CollatManagement task");
    }
    const provider = getProviderOrThrow(chainId);
    const numCoins = await IStableSwap__factory.connect(
      positionPoolAddress,
      provider,
    ).N_COINS();
    let coinIndex: number | undefined;
    for (let i = 0; i < numCoins; i++) {
      const coin = await IStableSwap__factory.connect(
        positionPoolAddress,
        provider,
      ).coins(i);
      if (coin === task.data.collateralToken?.address) {
        coinIndex = i;
        break;
      }
    }
    if (coinIndex === undefined) {
      throw new Error("Collateral token not found in position pool");
    }

    const removeOrFeedOn: HealthFactorActOn[] = [];
    if (task.data.underCollatPool) {
      removeOrFeedOn.push("undercollat");
    }
    if (task.data.overCollatPool) {
      removeOrFeedOn.push("overcollat");
    }

    const typeSafe: CollatManagementRemovePosition = {
      targetHealthFactor: task.data.targetHealthFactor,
      collatTokenDecimals: task.data.collateralToken?.decimals ?? 18,
      collateralToken: requireNotNullish(task.data.collateralToken?.address),
      oracleAddress: oracleAddress,
      lendingPoolAddress: poolAddress,
      positionPoolAddress: requireNotNullish(positionPoolAddress),
      lendingProtocol: "aave_v3",
      positionProtocol: positionProtocol,
      coinIndex,
      numCoins: Number(numCoins),
      removeOrFeedOn,
      liquidityRemovalSlippage: 0.015, // 1.5% slippage
    };

    return {
      generator: COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR,
      transactionArgs: JSON.stringify(typeSafe),
    };
  }
  const typeSafe: CollatManagement = {
    targetHealthFactor: task.data.targetHealthFactor,
    collatTokenDecimals: task.data.collateralToken?.decimals ?? 18,
    collateralToken: requireNotNullish(task.data.collateralToken?.address),
    oracleAddress: oracleAddress,
    lendingPoolAddress: poolAddress,
    lendingProtocol: "aave_v3",
    missingTopUpBalanceMode: "currentBalance",
  };

  return {
    generator: COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(typeSafe),
  };
};
