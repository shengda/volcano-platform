import { Alchemy, Log, TransactionReceipt } from "alchemy-sdk";
import { getAlchemy, getProviderOrThrow } from "../singletons";
import { TransactionHash } from "../types/TransactionHash";
import { ChainId } from "../types/ChainId";
import { boolFilter, requireNotNullish } from "@fountain/common/src/Undefined";
import { NATIVE_CURRENCY_ADDRESS, tokenInterface } from "../constants";
import {
  AbiCoder,
  ethers,
  formatUnits,
  id,
  Interface,
  Provider,
  Result,
} from "ethers";
import { Address } from "../types/Address";
import { GELATO_FEE_COLECTOR, getNetworkByChainId } from "../networks";
import { ERC20__factory } from "@fountain/solidity";
import { TokenInfo } from "../assets";
import BN from "bignumber.js";
import { getGraphQlClient } from "../singletons/graphql";
import { INTENT_ACTION_COMPLETE_LOGS } from "./intents/docs";
import { LOG } from "../logs/logger";

const LIQUIDITY_INFO_ID = ethers.id(
  "PreLiquidateInfo(address,uint256,uint256)",
);

const RECEIVED_TOKEN_LOG_ID = ethers.id(
  "ReceivedTokenAmounts(uint256,address)",
);

const CALCULATED_SELL_AMOUNT_LOG_ID = ethers.id(
  "CalculatedSellAmount(bytes32,uint256,address)",
);

export interface TransferTx {
  from: Address;
  to: Address;
  value: string;
  tokenAddress: Address;
}

interface RawSwapLog {
  address: string;
  parsed: Result;
}

interface TransferTxCollection {
  outgoingTransfers: TransferTx[];
  incomingTransfers: TransferTx[];
}

const abiCoder = AbiCoder.defaultAbiCoder();

interface TokenDetails {
  tokenAddress: Address;
  amount: string;
  symbol: string | undefined;
  decimals: number | undefined;
}

interface AutomationExecutionDetails {
  transactionHash: TransactionHash;
  outgoingTransfers?: TransferTx[];
  incomingTransfers?: TransferTx[];
  removePositionStats?: {
    totalLiquidityBefore: string;
    removedLiquidity: string;
    receivedTokens: TokenDetails[];
    // TODO slippage at this level (after remove and liquidate)
  };
  taskId?: string;
  chainId?: ChainId;
  gasFee: string;
  blockNumber: number;
  blockTimestamp: number | undefined;
  feeDetails: {
    slippage?: string;
    gelatoFee: string | undefined;
  };
}
interface RawLog {
  tokenAddress: string;
  parsed: Result;
}

export const getIntentCompletedDetails = async ({
  chainId,
  intentActionHash,
}: {
  chainId: ChainId;
  intentActionHash: string;
}) => {
  const client = getGraphQlClient(chainId);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await client.request(INTENT_ACTION_COMPLETE_LOGS, {
    safeIntentHashes: [intentActionHash],
  });
  if (!data?.intentActionCompletes.length) {
    return undefined;
  }
  const intentCompleted = data.intentActionCompletes[0];
  const txHash = TransactionHash.ofStringOrThrow(
    intentCompleted.transactionHash,
  );

  return await getDetailsFromTxHash({
    txHash,
    safeAddress: Address.ofStringOrThrow(intentCompleted.safe),
    chainId,
  });
};

const formatFee = (fee: string, units: number) => {
  let formattedFee = new BN(formatUnits(fee, units)).toFixed(0).toString();
  try {
    formattedFee = Number(formattedFee).toLocaleString();
  } catch (e) {
    //
  }
  return formattedFee;
};

// consider the case where theres just a transfer
// also where theres multiple calls in one batch (ie two transfers in one automation execution)
// possibly input safe address
export const getDetailsFromTxHash = async ({
  txHash,
  safeAddress,
  alchemyClient: alchemyClientArg,
  provider: providerArg,
  chainId,
}: {
  txHash: TransactionHash;
  safeAddress: Address;
  alchemyClient?: Alchemy;
  provider?: Provider;
  chainId: ChainId;
}): Promise<AutomationExecutionDetails> => {
  const alchemyClient =
    alchemyClientArg || requireNotNullish(getAlchemy(chainId));

  const provider = providerArg || getProviderOrThrow(chainId);

  const transactionResult = requireNotNullish(
    await (await alchemyClient.transact.getTransaction(txHash))?.wait(1),
  );

  const gasUsed = formatFee(transactionResult.gasUsed.toString(), 0);

  const blockNumber = transactionResult.blockNumber;
  const block = await provider.getBlock(blockNumber);
  if (!block) {
    LOG.error(`Failed to fetch block for blockNumber: ${blockNumber}`);
  }
  const blockTimestamp = block?.timestamp;

  if (
    transactionResult.logs.some(
      (log) => log.topics[0] === CALCULATED_SELL_AMOUNT_LOG_ID,
    )
  ) {
    const details = await parseRemovePositionLogs(
      transactionResult,
      provider,
      chainId,
      safeAddress,
    );

    return { ...details, transactionHash: txHash };
  }

  const ethTransfers = await getEthTransferData({
    txHash,
    safeAddress,
    apiKey: "CNVNT45XYRP1YBI3E591QU2VB6GF8KS9XZ",
  });

  const erc20Transfers = await getErc20TransferData({
    logs: transactionResult.logs,
    safeAddress,
  });

  const feeDetails = await parseFeeDetails(
    transactionResult.logs,
    erc20Transfers,
  );

  const outgoingTransfers = mergeSameTokenTransfers([
    ...ethTransfers.outgoingTransfers,
    ...erc20Transfers.outgoingTransfers,
  ]);

  const incomingTransfers = mergeSameTokenTransfers([
    ...ethTransfers.incomingTransfers,
    ...erc20Transfers.incomingTransfers,
  ]);

  return {
    blockTimestamp,
    blockNumber,
    transactionHash: txHash,
    gasFee: gasUsed,
    outgoingTransfers,
    incomingTransfers,
    feeDetails,
  };
};

const mergeSameTokenTransfers = (transfers: TransferTx[]) => {
  return transfers.reduce<TransferTx[]>(
    (accumulatedTransfers, currentTransfer) => {
      const matchingTransfer = accumulatedTransfers.find(
        (existingTransfer) =>
          existingTransfer.from === currentTransfer.from &&
          existingTransfer.to === currentTransfer.to &&
          existingTransfer.tokenAddress === currentTransfer.tokenAddress,
      );

      if (matchingTransfer) {
        matchingTransfer.value = new BN(matchingTransfer.value)
          .plus(new BN(currentTransfer.value))
          .toString();
      } else {
        accumulatedTransfers.push({ ...currentTransfer });
      }

      return accumulatedTransfers;
    },
    [],
  );
};
const mapRawLogToTransferTx = (parsedLog: RawLog): TransferTx | undefined => {
  const tokenAddress = Address.ofString(parsedLog.tokenAddress);
  const from = Address.ofString(parsedLog.parsed[0]);
  const to = Address.ofString(parsedLog.parsed[1]);
  if (!tokenAddress || !from || !to) {
    return undefined;
  }
  return {
    from,
    to,
    tokenAddress,
    value: parsedLog.parsed[2].toString(),
  };
};

const parseFeeDetails = (
  logs: Log[],
  erc20Transfers: TransferTxCollection,
): { slippage: string; gelatoFee: string | undefined } => {
  const bridgeFillInterface = new Interface([
    {
      inputs: [
        {
          internalType: "bytes32",
          name: "source",
          type: "bytes32",
        },
        {
          internalType: "address",
          name: "inputToken",
          type: "address",
        },
        {
          internalType: "address",
          name: "outputToken",
          type: "address",
        },
        {
          internalType: "uint256",
          name: "inputTokenAmount",
          type: "uint256",
        },
        {
          internalType: "uint256",
          name: "outputTokenAmount",
          type: "uint256",
        },
      ],
      name: "BridgeFill",
      type: "event",
    },
  ]);

  const bridgeFillTopicEventHash = id(
    "BridgeFill(bytes32,address,address,uint256,uint256)",
  );

  const bridgeFillLogs = logs
    .filter(
      (log) => log.topics.length && log.topics[0] === bridgeFillTopicEventHash,
    )
    .map((log) => {
      const tempParsed = bridgeFillInterface.parseLog(log)?.args;
      if (!tempParsed) {
        return undefined;
      }
      return {
        address: log.address,
        parsed: tempParsed,
      };
    })
    .filter(boolFilter)
    .map((info): RawSwapLog => ({ ...info, parsed: info.parsed! }));

  let feeDetails = {
    slippage: "0%",
    gelatoFee: undefined as string | undefined,
  };

  if (bridgeFillLogs?.[0]) {
    // const [, , outputToken, , outputTokenAmount] = bridgeFillLogs[0].parsed;
    const [, , outputToken] = bridgeFillLogs[0].parsed;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const receivedAmount: any = erc20Transfers.incomingTransfers.find(
      (transfer) => transfer.tokenAddress === outputToken,
    )?.value;

    if (receivedAmount) {
      // const expectedAmount = outputTokenAmount.toString();
      // const slippage =
      //   ((expectedAmount - receivedAmount) / expectedAmount) * 100;

      feeDetails = {
        // slippage: slippage.toFixed(2) + "%",
        slippage: "0%",
        gelatoFee: undefined,
      };
    } else {
      LOG.info("No matching incoming transfer found");
    }
  } else {
    LOG.info("No BridgeFill log found");
  }

  const logExecWithSigFeeCollectorInterface = new Interface([
    {
      type: "event",
      name: "LogExecWithSigFeeCollector",
      inputs: [
        { name: "correlationId", type: "bytes32" },
        { name: "service", type: "address" },
        { name: "checkerSigner", type: "address" },
        { name: "feeToken", type: "address" },
        { name: "observedFee", type: "uint256" },
        { name: "sender", type: "address" },
      ],
    },
  ]);

  const logExecWithSigFeeCollectorTopicEventHash = id(
    "LogExecWithSigFeeCollector(bytes32,address,address,address,uint256,address)",
  );

  const logExecWithSigFeeCollectorLogs = logs
    .filter(
      (log) =>
        log.topics.length &&
        log.topics[0] === logExecWithSigFeeCollectorTopicEventHash,
    )
    .map((log) => {
      const tempParsed =
        logExecWithSigFeeCollectorInterface.parseLog(log)?.args;
      if (!tempParsed) {
        return undefined;
      }
      return {
        address: log.address,
        parsed: tempParsed,
      };
    })
    .filter(boolFilter);
  if (logExecWithSigFeeCollectorLogs?.[0]) {
    const [, , , , observedFee, ,] = logExecWithSigFeeCollectorLogs[0].parsed;

    const formattedFee = formatFee(observedFee.toString(), 9);
    feeDetails = {
      ...feeDetails,
      gelatoFee: formattedFee,
    };
  }

  return feeDetails;
};

const getErc20TransferData = async ({
  logs,
  safeAddress,
}: {
  logs: Log[];
  safeAddress: Address;
}): Promise<TransferTxCollection> => {
  // from, to, value
  const erc20TransferEvent = ethers.id("Transfer(address,address,uint256)");
  const erc20Transfers = logs
    .filter((log) => log.topics.length && log.topics[0] === erc20TransferEvent)
    .map((log) => ({
      tokenAddress: log.address,
      parsed: tokenInterface.parseLog(log)?.args,
    }))
    .filter((info) => !!info.parsed)
    .map((info): RawLog => ({ ...info, parsed: info.parsed! }));

  const parsedTransfers = erc20Transfers.map(mapRawLogToTransferTx);

  const outgoingTransfers = parsedTransfers
    .filter((obj) => obj?.from === safeAddress)
    .filter(boolFilter);

  const incomingTransfers = parsedTransfers
    .filter((obj) => obj?.to === safeAddress)
    .filter(boolFilter);

  return { outgoingTransfers, incomingTransfers };
};

const getEthTransferData = async ({
  txHash,
  safeAddress,
  apiKey,
}: {
  txHash: TransactionHash;
  safeAddress: Address;
  apiKey: string;
}): Promise<TransferTxCollection> => {
  const baseUrl = "https://api-sepolia.etherscan.io/api";

  // Get internal transactions
  const internalTxUrl = `${baseUrl}?module=account&action=txlistinternal&txhash=${txHash}&apikey=${apiKey}`;
  const internalTxResponse = await fetch(internalTxUrl);
  if (!internalTxResponse || !internalTxResponse.ok) {
    LOG.error(`Failed to fetch internal transactions for txHash: ${txHash}`);
    return { outgoingTransfers: [], incomingTransfers: [] };
  }
  const data = await internalTxResponse.json();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const internalTxs: TransferTx[] = (data as any).result
    .filter(
      (tx) =>
        [tx.from.toLowerCase(), tx.to.toLowerCase()].includes(
          safeAddress.toLowerCase(),
        ) && tx.to.toLowerCase() !== GELATO_FEE_COLECTOR.toLowerCase(),
    )
    .map((tx) => ({
      from: tx.from,
      to: tx.to,
      value: tx.value,
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
    }));

  return {
    outgoingTransfers: internalTxs.filter(
      (tx) => tx.from.toLowerCase() === safeAddress.toLowerCase(),
    ),
    incomingTransfers: internalTxs.filter(
      (tx) => tx.to.toLowerCase() === safeAddress.toLowerCase(),
    ),
  };
};

const getTokenDetails = async (
  tokenAddress: string,
  tokens: readonly TokenInfo[],
  provider: Provider,
): Promise<{ symbol: string; decimals: number } | undefined> => {
  const localToken = tokens.find((token) => token.address === tokenAddress);
  if (localToken) {
    return localToken;
  }
  const onChainInfoGetter = ERC20__factory.connect(tokenAddress, provider);
  const [symbol, decimals] = await Promise.all([
    onChainInfoGetter.symbol(),
    onChainInfoGetter.decimals(),
  ]);
  return { symbol, decimals: Number(decimals) };
};

const parseRemovePositionLogs = async (
  transactionResult: TransactionReceipt,
  provider: Provider,
  chainId: ChainId,
  safeAddress: Address,
) => {
  const tokens = getNetworkByChainId(chainId)?.tokens.tokens ?? [];
  // TODO do IDs correctly
  const liquidityInfoLog = transactionResult.logs.find(
    (log) => log.topics[0] === LIQUIDITY_INFO_ID,
  );
  const receivedTokenLogs = transactionResult.logs.filter(
    (log) => log.topics[0] === RECEIVED_TOKEN_LOG_ID,
  );

  const calculatedSellAmountLog = transactionResult.logs.find(
    (log) => log.topics[0] === CALCULATED_SELL_AMOUNT_LOG_ID,
  );

  if (
    !liquidityInfoLog ||
    !receivedTokenLogs.length ||
    !calculatedSellAmountLog
  ) {
    throw new Error("Liquidity info or received token amounts log not found");
  }

  //////////////////////////////////
  // TODO decode using ABI rather than this shit
  const liquidityTokenAddress = abiCoder.decode(
    ["address"],
    liquidityInfoLog.topics[1]!,
  )[0];
  const totalLiquidity = abiCoder.decode(
    ["uint256"],
    liquidityInfoLog.topics[2]!,
  )[0];
  const removedLiquidity = abiCoder.decode(
    ["uint256"],
    liquidityInfoLog.topics[3]!,
  )[0];
  const liquidityTokenDetails = await getTokenDetails(
    liquidityTokenAddress,
    tokens,
    provider,
  );
  if (!liquidityTokenDetails) {
    LOG.error("Liquidity token details not found");
  }

  //////////////////////////////////
  const receivedTokens: {
    amount: string;
    tokenAddress: Address;
    symbol: string;
    decimals: number;
  }[] = [];

  await Promise.all(
    receivedTokenLogs.map(async (log) => {
      const amount = abiCoder.decode(["uint256"], log.topics[1]!)[0];
      const tokenAddress = abiCoder.decode(["address"], log.topics[2]!)[0];
      if (!tokenAddress) {
        return;
      }
      const tokenDetails = await getTokenDetails(
        tokenAddress,
        tokens,
        provider,
      );
      receivedTokens.push({
        amount: amount.toString(),
        tokenAddress: Address.ofStringOrThrow(tokenAddress),
        symbol: tokenDetails?.symbol ?? "Unknown",
        decimals: Number(tokenDetails?.decimals?.toString() ?? 0),
      });
    }),
  );

  const blockInfo = await provider.getBlock(transactionResult.blockNumber);

  const formattedTotal = new BN(totalLiquidity).shiftedBy(
    -(liquidityTokenDetails?.decimals ?? 0),
  );
  const totalLiquidityNonZero =
    formattedTotal.toFixed(3) !== "0.000"
      ? formattedTotal.toFixed(3)
      : formattedTotal;

  const formattedRemoved = new BN(removedLiquidity).shiftedBy(
    -(liquidityTokenDetails?.decimals ?? 0),
  );
  const removedLiquidityNonZero =
    formattedRemoved.toFixed(3) !== "0.000"
      ? formattedRemoved.toFixed(3)
      : formattedRemoved;

  return {
    // TODO use utils
    removePositionStats: {
      totalLiquidityBefore: totalLiquidityNonZero.toString(),
      removedLiquidity: removedLiquidityNonZero.toString(),
      receivedTokens,
    },
    gasFee: formatFee(transactionResult.gasUsed.toString(), 0),
    blockNumber: transactionResult.blockNumber,
    taskId: calculatedSellAmountLog.topics[1]?.toString(),
    chainId,
    safeAddress,
    blockTimestamp: blockInfo?.timestamp,
    feeDetails: {
      slippage: "0%",
      gelatoFee: undefined,
    },
  };
};
