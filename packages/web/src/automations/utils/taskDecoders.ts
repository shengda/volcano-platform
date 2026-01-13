import { generateRandomString } from "../../lib/utils";
import {
  AddressType,
  createUnknownExternalAddress,
  getAddressFromAddressType,
} from "../../utils/addresses";
import {
  LendingAction,
  LendingData,
  TransactionBuilderCollateralManagerTask,
  TransactionBuilderLendingTask,
  TransactionBuilderLiFiSwapTask,
  TransactionBuilderTask,
  TransactionBuilderTaskType,
  TransactionBuilderZeroExSwapTask,
} from "../transaction-builder/tasks-editor/tasks.types";
import { AAVE_V3_POOL_ABI } from "./constants";
import {
  TOKEN_INFO_BY_CHAIN_ADDRESS,
  TokenInfo,
  NATIVE_CURRENCY_ADDRESS,
  decodeTransferData,
  getContractAddress,
  SupportedCollateralManagerProtocols,
} from "@fountain/protocol-sdk";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { LifiRequestSchema } from "@fountain/web3-functions/web3-functions/automation-manager/lifi/types";
import {
  BATCH_TRANSACTION_GENERATOR,
  BatchGeneratorSchema,
  COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR,
  COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR,
  CollatManagementRemovePositionSchema,
  CollatManagementSchema,
  LIFI_TRANSACTION_GENERATOR,
  OffchainTransactionGenerator,
  PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR,
  SIMPLE_TRANSACTION_GENERATOR,
  ZERO_EX_TRANSACTION_GENERATOR,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import {
  ZeroExApiArgsWrapperSchema,
  ZeroExPercentageSchema,
} from "@fountain/web3-functions/web3-functions/automation-manager/zero-ex/types";
import { Interface } from "ethers";
import { decodeFunctionData, erc20Abi } from "viem";

// lazy
interface SimpleTx {
  to: `0x${string}`;
  data: `0x${string}`;
  value: bigint;
  operation: number;
}

export const decodeTaskFromSimpleTx = ({
  chainId,
  simpleTx,
  tokens,
  orgAddresses,
}: {
  chainId: ChainId;
  simpleTx: SimpleTx;
  tokens: readonly TokenInfo[];
  orgAddresses: AddressType[];
}): Required<TransactionBuilderTask> => {
  // 1. check if tx is just a native token transfer
  if (simpleTx.data === "0x") {
    const nativeToken = tokens.find(
      (t) => t.address === NATIVE_CURRENCY_ADDRESS,
    );
    if (!nativeToken) throw new Error(`Native token not found`);

    return {
      id: generateRandomString(),
      type: TransactionBuilderTaskType.Transfer,
      data: {
        amountBN: simpleTx.value,
        token: nativeToken,
        recipient:
          orgAddresses.find(
            (a) =>
              getAddressFromAddressType(a)?.toLowerCase() ===
              simpleTx.to.toLowerCase(),
          ) ?? createUnknownExternalAddress(simpleTx.to),
      },
    };
  }

  // 2. check if this is a ERC20 transfer task
  try {
    const erc20Decoded = decodeFunctionData({
      abi: erc20Abi,
      data: simpleTx.data as `0x${string}`,
    });
    if (erc20Decoded.functionName !== "transfer")
      throw new Error("ERC20: Not transfer function");
    const toAddress = erc20Decoded.args[0];
    const amountBN = erc20Decoded.args[1];
    const recipient =
      orgAddresses.find(
        (a) =>
          getAddressFromAddressType(a)?.toLowerCase() ===
          toAddress.toLowerCase(),
      ) ?? createUnknownExternalAddress(toAddress);

    // TODO: support searching dynamic token
    const token = tokens.find(
      (t) => t.address.toLowerCase() === simpleTx.to.toLowerCase(),
    );
    if (!token) throw new Error("Cant find token in known tokens list");
    return {
      id: generateRandomString(),
      type: TransactionBuilderTaskType.Transfer,
      data: {
        amountBN,
        recipient,
        token,
      },
    };
  } catch {
    // do nothing and continue to next check
  }

  if (
    [getContractAddress(chainId, "aaveV3Pool")].includes(
      Address.ofString(simpleTx.to) as Address,
    )
  ) {
    const decodedAsLending = decodeLendingTask({
      simpleTx,
      tokens,
    });
    if (decodedAsLending) {
      return decodedAsLending;
    }
  }

  // 3. use smart contract call task as a catch all
  return {
    type: TransactionBuilderTaskType.SmartContract,
    data: {
      contractAddress: Address.ofStringOrThrow(simpleTx.to),
      callData: simpleTx.data as `0x${string}`,
      value: simpleTx.value,
      operation: (simpleTx.operation ?? 0) as 0 | 1,
    },
    id: generateRandomString(),
  };
};

export const decodeOnchainTaskFromGenerator = (
  tx: { to: Address; data: `0x${string}`; value: bigint; operation?: 0 | 1 },
  tokens: readonly TokenInfo[],
  orgAddresses: AddressType[],
): Required<TransactionBuilderTask> | null => {
  try {
    const decodedTransfer = decodeTransferData(tx);
    const token = tokens.find(
      (t) =>
        t.address.toLowerCase() === decodedTransfer.tokenAddress.toLowerCase(),
    );
    if (!token) throw new Error("Token not found");
    const recipient = orgAddresses.find(
      (a) =>
        getAddressFromAddressType(a)?.toLowerCase() ===
        decodedTransfer.toAddress.toLowerCase(),
    );
    if (!recipient) throw new Error("Token not found");
    return {
      id: generateRandomString(),
      type: TransactionBuilderTaskType.Transfer,
      data: {
        amountBN: decodedTransfer.amount,
        token,
        recipient,
      },
    };
  } catch (e) {
    // do nothing
  }
  // on chain swaps are no longer a thing
  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.SmartContract,
    data: {
      contractAddress: tx.to,
      callData: tx.data as `0x${string}`,
      value: tx.value,
      operation: (tx.operation ?? 0) as 0 | 1,
    },
  };
};

const decodeLendingTask = ({
  simpleTx,
  tokens,
}: {
  simpleTx: SimpleTx;
  tokens: readonly TokenInfo[];
}): (TransactionBuilderLendingTask & { data: LendingData }) | null => {
  let action: LendingAction | null = null;
  let tokenAddress: Address | null = null;
  let amount: string | null = null;
  const iface = new Interface(AAVE_V3_POOL_ABI);
  try {
    const decoded = iface.decodeFunctionData("withdraw", simpleTx.data);
    if (decoded.functionName !== "withdraw") throw new Error("Invalid action");
    action = "withdraw";
    tokenAddress = decoded.args[0];
    amount = decoded.args[1];
  } catch {
    //
  }

  if (!action) {
    try {
      const decoded = iface.decodeFunctionData("supply", simpleTx.data);
      if (decoded.functionName !== "supply") throw new Error("Invalid action");
      action = "deposit";
      tokenAddress = decoded.args[0];
      amount = decoded.args[1];
    } catch {
      //
    }
  }
  if (!action) {
    try {
      const decoded = iface.decodeFunctionData("borrow", simpleTx.data);
      if (decoded.functionName !== "borrow") throw new Error("Invalid action");
      action = "borrow";
      tokenAddress = decoded.args[0];
      amount = decoded.args[1];
    } catch {
      //
    }
  }
  if (!action || amount === null || !tokenAddress) return null;
  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.Lending,
    data: {
      poolType: "aave_v3",
      action,
      token: tokens.find((t) => t.address === tokenAddress)!,
      amountBN: BigInt(amount),
    },
  };
};

const decodeOffchainLiFiTask = (
  tx: OffchainTransactionGenerator,
): TransactionBuilderLiFiSwapTask => {
  if (tx.generator !== LIFI_TRANSACTION_GENERATOR)
    throw new Error("Invalid transaction generator");

  const parsedArgs = LifiRequestSchema.parse(JSON.parse(tx.transactionArgs));
  const fromChain = ChainId.ofStringOrThrow(parsedArgs.fromChain);
  const toChain = ChainId.ofStringOrThrow(parsedArgs.toChain);
  const fromAddress = Address.ofStringOrThrow(parsedArgs.fromAddress);
  const toAddress = parsedArgs.toAddress
    ? Address.ofStringOrThrow(parsedArgs.toAddress)
    : undefined;
  const fromToken = Address.ofStringOrThrow(parsedArgs.fromToken);
  const toToken = Address.ofStringOrThrow(parsedArgs.toToken);
  const inputToken = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
    ChainAddress.of(fromChain, fromToken),
  );
  if (!inputToken) throw new Error("Input token not found");
  const outputToken = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
    ChainAddress.of(toChain, toToken),
  );
  if (!outputToken) throw new Error("Output token not found");

  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.LiFiSwap,
    data: {
      // @ts-expect-error wont list all bridges for now
      allowBridges: parsedArgs.allowBridges,
      // @ts-expect-error wont list all exchanges for now
      allowExchanges: parsedArgs.allowExchanges,
      slippage: String(parsedArgs.slippage * 100),
      fromAddress,
      toAddress,
      priority: parsedArgs.order,
      pay: {
        unit: "absolute",
        asset: inputToken,
        value: parsedArgs.fromAmount,
        chain: fromChain,
      },
      receive: {
        unit: "absolute",
        asset: outputToken,
        value: undefined,
        chain: toChain,
      },
    },
  };
};

const findToken = (address: string, tokens: Readonly<TokenInfo[]>) => {
  return tokens.find((token) => token.address === address);
};

const decodeOffchainPercentageZeroExTask = (
  tx: OffchainTransactionGenerator,
): TransactionBuilderZeroExSwapTask => {
  if (tx.generator !== PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR)
    throw new Error("Invalid transaction generator");

  const parsedArgs = ZeroExPercentageSchema.parse(
    JSON.parse(tx.transactionArgs),
  );

  const chainId = ChainId.ofIntOrThrow(BigInt(parsedArgs.chainId));
  const apiParams = parsedArgs.apiParams;
  const sellToken = apiParams.sellToken;
  const buyToken = apiParams.buyToken;
  const sellPercentage = parsedArgs.sellPercentage;
  const slippagePercentage = apiParams.slippagePercentage;

  const tokens = getNetworkByChainId(chainId)?.tokens.tokens;
  if (!tokens) throw new Error("Tokens not found for chain");

  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.ZeroEx,
    data: {
      pay: {
        unit: "percentage",
        asset: findToken(sellToken, tokens),
        value: sellPercentage.toString(),
      },
      receive: {
        unit: "absolute",
        asset: findToken(buyToken, tokens),
        value: undefined,
      },
      slippage:
        slippagePercentage !== undefined
          ? String(parseFloat(slippagePercentage) * 100)
          : "0.5",
    },
  };
};
const decodeOffchainZeroExTask = (
  tx: OffchainTransactionGenerator,
): TransactionBuilderZeroExSwapTask => {
  if (tx.generator !== ZERO_EX_TRANSACTION_GENERATOR)
    throw new Error("Invalid transaction generator");

  const parsedArgs = ZeroExApiArgsWrapperSchema.parse(
    JSON.parse(tx.transactionArgs),
  );

  const chainId = ChainId.ofIntOrThrow(BigInt(parsedArgs.chainId));
  const apiParams = parsedArgs.apiParams;
  const sellToken = apiParams.sellToken;
  const buyToken = apiParams.buyToken;
  const sellAmount = apiParams.sellAmount;
  const buyAmount = apiParams.buyAmount;
  const slippagePercentage = apiParams.slippagePercentage;

  const tokens = getNetworkByChainId(chainId)?.tokens.tokens;
  if (!tokens) throw new Error("Tokens not found for chain");

  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.ZeroEx,
    data: {
      pay: {
        unit: "absolute",
        asset: findToken(sellToken, tokens),
        value: sellAmount !== undefined ? sellAmount : undefined,
      },
      receive: {
        unit: "absolute",
        asset: findToken(buyToken, tokens),
        value: buyAmount !== undefined ? buyAmount : undefined,
      },
      slippage:
        slippagePercentage !== undefined
          ? String(parseFloat(slippagePercentage) * 100)
          : "0.5",
    },
  };
};

const decodeOffchainCollateralManagementTask = (
  tx: OffchainTransactionGenerator,
  chainId: ChainId,
  tokens: readonly TokenInfo[],
): TransactionBuilderCollateralManagerTask => {
  if (tx.generator !== COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR)
    throw new Error("Invalid transaction generator");

  const parsedArgs = CollatManagementSchema.parse(
    JSON.parse(tx.transactionArgs),
  );

  let protocol: SupportedCollateralManagerProtocols;
  switch (parsedArgs.lendingPoolAddress) {
    case getContractAddress(chainId, "aaveV3Pool"):
      protocol = "aave_v3";
      break;
    default:
      throw new Error("Unknown protocol");
  }

  const collatToken = findToken(parsedArgs.collateralToken, tokens);
  if (!collatToken) throw new Error("Collateral token not found");

  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.CollateralManager,
    data: {
      protocol,
      targetHealthFactor: parsedArgs.targetHealthFactor,
      collateralToken: collatToken,
      debtToken: undefined,
      overCollatOption: "adjustCollat", // TODO once we store this in params, adjust it
      underCollatOption: "adjustCollat",
      overCollatPool: undefined, // for the simple COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR, these will both be undefined
      underCollatPool: undefined,
    },
  };
};

const decodeOffchainCollateralManagementRemovePositionTask = (
  tx: OffchainTransactionGenerator,
  chainId: ChainId,
  tokens: readonly TokenInfo[],
): TransactionBuilderCollateralManagerTask => {
  if (
    tx.generator !== COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR
  )
    throw new Error("Invalid transaction generator");

  const parsedArgs = CollatManagementRemovePositionSchema.parse(
    JSON.parse(tx.transactionArgs),
  );

  let protocol: SupportedCollateralManagerProtocols;
  switch (parsedArgs.lendingPoolAddress) {
    case getContractAddress(chainId, "aaveV3Pool"):
      protocol = "aave_v3";
      break;
    default:
      throw new Error("Unknown protocol");
  }

  const collatToken = findToken(parsedArgs.collateralToken, tokens);
  if (!collatToken) throw new Error("Collateral token not found");

  const collatPool = {
    poolAddress: Address.ofStringOrThrow(parsedArgs.positionPoolAddress),
    type: parsedArgs.positionProtocol,
  };

  return {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.CollateralManager,
    data: {
      protocol,
      targetHealthFactor: parsedArgs.targetHealthFactor,
      collateralToken: collatToken,
      debtToken: undefined,
      overCollatOption: "adjustCollat", // TODO once we store this in params, adjust it
      underCollatOption: "adjustCollat",
      underCollatPool: parsedArgs.removeOrFeedOn.includes("undercollat")
        ? collatPool
        : undefined,
      overCollatPool: parsedArgs.removeOrFeedOn.includes("overcollat")
        ? collatPool
        : undefined,
    },
  };
};

export const decodeOffchainTasksFromGenerators = (
  tx: OffchainTransactionGenerator,
  tokens: readonly TokenInfo[],
  orgAddresses: AddressType[],
  chainId: ChainId,
): TransactionBuilderTask[] => {
  switch (tx.generator) {
    case BATCH_TRANSACTION_GENERATOR: {
      const tasks = BatchGeneratorSchema.parse(JSON.parse(tx.transactionArgs));
      return tasks.flatMap(
        (
          task, // TODO: add type safety
        ) =>
          decodeOffchainTasksFromGenerators(
            {
              generator: task.generator,
              transactionArgs: task.transactionArgs,
            },
            tokens,
            orgAddresses,
            chainId,
          ),
      );
    }
    case SIMPLE_TRANSACTION_GENERATOR: {
      const task = decodeOnchainTaskFromGenerator(
        JSON.parse(tx.transactionArgs),
        tokens,
        orgAddresses,
      );
      if (task === null) throw new Error("Failed to decode task");
      return [task];
    }
    case LIFI_TRANSACTION_GENERATOR:
      return [decodeOffchainLiFiTask(tx)];
    case PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR:
      return [decodeOffchainPercentageZeroExTask(tx)];
    case ZERO_EX_TRANSACTION_GENERATOR:
      return [decodeOffchainZeroExTask(tx)];
    case COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR:
      return [decodeOffchainCollateralManagementTask(tx, chainId, tokens)];
    case COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR:
      return [
        decodeOffchainCollateralManagementRemovePositionTask(
          tx,
          chainId,
          tokens,
        ),
      ];
    default:
      throw new Error(`Unknown generator: ${tx.generator}`);
  }
};
