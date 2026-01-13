import { generateRandomString } from "../../../lib/utils";
import {
  TransactionBuilderTaskType,
  TransactionBuilderRemovePositionTask,
  TransactionBuilderZeroExSwapTask,
  RemovePositionData,
  DepegRemovePositionData,
  HackRemovePositionData,
} from "../../transaction-builder/tasks-editor/tasks.types";
import { SafeIntentWithName } from "../../types";
import { createOffchainAutomationRequest } from "../automation";
import { prepareZeroExSwapData } from "./zeroEx";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  getProvider,
  getCreateOffchainAutomationArgs,
  FormattedOffchainAutomationArgs,
  getProviderOrThrow,
} from "@fountain/protocol-sdk";
import { getContractAddress } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  AutomationManager,
  CurveLiquidityRemover__factory,
  IUniswapV2Pair__factory,
  UniswapLiquidityRemover__factory,
} from "@fountain/solidity";
import {
  LP_REMOVER_TRANSACTION_GENERATOR,
  LpRemover,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { AbiCoder, AddressLike, BytesLike, ethers } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();
interface BuildTasksReturn {
  name: string;
  args: [
    BytesLike,
    AddressLike,
    AutomationManager.OffchainAutomationRequestStruct,
  ];
}

export const compileSimpleRemovePositionTasks = async ({
  chainId,
  task,
}: {
  chainId: ChainId;
  task: TransactionBuilderRemovePositionTask;
}) => {
  if (task.data?.type !== "simple") {
    throw new Error("Simple remove position is not supported");
  }
  if (task.data?.protocol === "Curve") {
    const curveLiquidityRemoverInterface =
      CurveLiquidityRemover__factory.createInterface();
    const data = curveLiquidityRemoverInterface.encodeFunctionData(
      "immediateRemoval",
      [task.data.poolAddress, task.data.percentageRemoval * 100, [1, 1]], // 10000 basis points = 100%
    );
    return {
      to: getContractAddress(chainId, "curveLiquidityRemover"),
      data,
      operation: 1,
      value: "0",
    };
  } else if (task.data?.protocol === "Uniswap") {
    const pair = IUniswapV2Pair__factory.connect(
      task.data.poolAddress,
      getProviderOrThrow(chainId),
    );
    const tokenA = await pair.token0();
    const tokenB = await pair.token1();
    const uniswapLiquidityRemoverInterface =
      UniswapLiquidityRemover__factory.createInterface();
    const data = uniswapLiquidityRemoverInterface.encodeFunctionData(
      "immediateRemovalAndGetTokenToSell",
      [
        abiCoder.encode(
          ["tuple(address,address,address,uint16)"],
          [
            [
              tokenA,
              tokenB,
              getContractAddress(chainId, "uniswapV2Router"),
              task.data.percentageRemoval * 100,
            ],
          ],
        ),
      ],
    );
    return {
      to: getContractAddress(chainId, "uniswapLiquidityRemover"),
      data,
      operation: 1,
      value: "0",
    };
  } else {
    throw new Error("Protocol not supported");
  }
};

/**
 * Builds an array because for depeg case, we want to build multiple tasks
 * and collect multiple signatures.
 */
const buildCurveTasks = (
  data: RemovePositionData & { protocol: "Curve" } & {
    type: "depeg" | "hack";
  },
  automationManagerAddress: Address,
  formattedAutomationRequest: FormattedOffchainAutomationArgs,
  automationName: string,
): BuildTasksReturn[] => {
  if (data.type === "depeg") {
    return data.depegConfigs.map((depegConfig) => {
      return {
        name: `${automationName} - ${depegConfig.swapPercentage}% depeg`,
        args: [
          abiCoder.encode(
            ["tuple(address,address,uint16,uint256[])"],
            [
              [
                data.poolAddress,
                data.tokenToLiquidate.address,
                requireNotNullish(depegConfig.swapPercentage) * 100, // TODO allow frontend to specify commas
                [1, 1], // 10000 basis points = 100%
              ],
            ],
          ),
          automationManagerAddress,
          formattedAutomationRequest,
        ],
      };
    });
  } else {
    return [
      {
        name: automationName,
        args: [
          abiCoder.encode(
            ["tuple(address,address,uint16,uint256[])"],
            [
              [
                data.poolAddress,
                data.tokenToLiquidate.address,
                data.percentageRemoval * 100,
                [1, 1],
              ],
            ],
          ),
          automationManagerAddress,
          formattedAutomationRequest,
        ],
      },
    ];
  }
};

/**
 * Builds an array because for depeg case, we want to build multiple tasks
 * and collect multiple signatures.
 */
const buildUniswapTasks = (
  data: RemovePositionData & { protocol: "Uniswap" } & {
    type: "depeg" | "hack";
  },
  router: Address,
  automationManagerAddress: Address,
  formattedAutomationRequest: FormattedOffchainAutomationArgs,
  automationName: string,
): BuildTasksReturn[] => {
  if (data.type === "depeg") {
    return data.depegConfigs.map((depegConfig) => {
      return {
        name: `${automationName} - ${depegConfig.percentageDepeg}% depeg`,
        args: [
          abiCoder.encode(
            ["address", "address", "address", "uint16"],
            [
              data.tokenToLiquidate.address,
              data.tokenToConvertInto.address,
              router,
              requireNotNullish(depegConfig.swapPercentage) * 100, // TODO allow frontend to specify commas
            ],
          ),
          automationManagerAddress,
          formattedAutomationRequest,
        ],
      };
    });
  } else {
    return [
      {
        name: automationName,
        args: [
          abiCoder.encode(
            ["address", "address", "address", "uint16"],
            [
              data.tokenToLiquidate.address,
              data.tokenToConvertInto.address,
              router,
              data.percentageRemoval * 100, //percentage for hack
            ],
          ),
          automationManagerAddress,
          formattedAutomationRequest,
        ],
      },
    ];
  }
};

const compileRemoveAndSwap = async ({
  automationName,
  chainId,
  task,
}: CompileRemovePositionTasksArgs & {
  task: TransactionBuilderRemovePositionTask & {
    data: HackRemovePositionData | DepegRemovePositionData;
  };
}) => {
  if (!task.data) throw new Error("Missing data for remove position task");
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const builtSwapTask: TransactionBuilderZeroExSwapTask = {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.ZeroEx,
    data: {
      pay: {
        asset: task.data.tokenToLiquidate,
        value: undefined,
        unit: "absolute",
      },
      receive: {
        asset: task.data.tokenToConvertInto,
        value: undefined,
        unit: "absolute",
      },
      slippage: "100", // TODO what slippage
    },
  };

  const provider = getProvider(chainId);

  const removeTaskFromSwap: LpRemover = {
    swapArgs: prepareZeroExSwapData(chainId, builtSwapTask, false),
    fromBlock: await (provider?.getBlockNumber() ?? 0),
  };
  const swapTaskThroughRemove = {
    generator: LP_REMOVER_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(removeTaskFromSwap),
  };

  // TODO validate that this is the right format
  const automationRequest = await createOffchainAutomationRequest({
    chainId,
    resolvers: [],
    tasks: [],
    schedule: {
      type: "automation",
      intervalInMs: task.data.twapSettings.intervalInMs,
      startTimeInMs: new Date().getTime(),
      endTimeInMs: undefined,
      maxExecutions: task.data.twapSettings.executions,
    },
    approvers: [],
    overrideTransaction: swapTaskThroughRemove,
  });
  const formattedAutomationRequest =
    getCreateOffchainAutomationArgs(automationRequest);

  let namesAndDatas: { name: string; data: `0x${string}` }[];
  let to: Address;
  if (task.data.protocol === "Curve") {
    const curveLiquidityRemoverInterface =
      CurveLiquidityRemover__factory.createInterface();
    const builtRequests = buildCurveTasks(
      task.data,
      automationManagerAddress,
      formattedAutomationRequest,
      automationName,
    );
    namesAndDatas = builtRequests.map((request) => ({
      name: request.name,
      data: curveLiquidityRemoverInterface.encodeFunctionData(
        "immediateRemovalThenOffchainAutomation",
        request.args,
      ) as `0x${string}`,
    }));

    to = getContractAddress(chainId, "curveLiquidityRemover");
  } else if (task.data.protocol === "Uniswap") {
    const uniswapLiquidityRemoverInterface =
      UniswapLiquidityRemover__factory.createInterface();
    const buildRequests = buildUniswapTasks(
      task.data,
      getContractAddress(chainId, "uniswapV2Router"),
      automationManagerAddress,
      formattedAutomationRequest,
      automationName,
    );
    namesAndDatas = buildRequests.map((request) => ({
      name: request.name,
      data: uniswapLiquidityRemoverInterface.encodeFunctionData(
        "immediateRemovalThenOffchainAutomation",
        request.args,
      ) as `0x${string}`,
    }));
    to = getContractAddress(chainId, "uniswapLiquidityRemover");
  } else {
    throw new Error("Protocol not supported");
  }

  const maxExecs = task.data.twapSettings.executions.toString();

  return {
    namesAndDatas,
    to,
    maxExecs,
  };
};

interface CompileRemovePositionTasksArgs {
  automationName: string;
  safeAddress: Address;
  chainId: ChainId;
  task: TransactionBuilderRemovePositionTask;
}

export const compileRemovePositionTasks = async ({
  automationName,
  safeAddress,
  chainId,
  task,
}: CompileRemovePositionTasksArgs): Promise<SafeIntentWithName[]> => {
  const data = task.data;
  if (!data) throw new Error("Missing data for remove position task");

  let namesAndDatas: { name: string; data: `0x${string}` }[];
  let to: Address;
  let maxExecs: string;
  if (data.type === "simple") {
    const res = await compileSimpleRemovePositionTasks({
      chainId,
      task,
    });
    namesAndDatas = [
      {
        name: automationName,
        data: res.data as `0x${string}`,
      },
    ];
    to = res.to;
    maxExecs = "1";
  } else if (data.type === "hack" || data.type === "depeg") {
    const res = await compileRemoveAndSwap({
      automationName,
      safeAddress,
      chainId,
      task: { ...task, data }, // hella dumb for typescript though
    });
    namesAndDatas = res.namesAndDatas;
    to = res.to;
    maxExecs = res.maxExecs;
  } else {
    throw new Error("Unsupported remove position type");
  }

  return namesAndDatas.map((nameAndData) => ({
    name: nameAndData.name,
    safeIntent: {
      to,
      value: "0",
      data: nameAndData.data,
      operation: 1,
      safe: safeAddress,
      nonce: ethers.keccak256(ethers.toUtf8Bytes(generateRandomString())),
      deadline: BigInt(
        Math.floor((new Date().getTime() * 2) / 1000),
      ).toString(),
      maxExecutions: maxExecs,
    },
  }));
};
