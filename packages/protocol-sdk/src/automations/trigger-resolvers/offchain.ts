import { ChainId } from "../../types/ChainId";
import {
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_GAS_PRICE_TAG,
  RESOLVER_NODE_OPERATOR_TAG,
  LOGIC_TYPE_TO_BIGINT,
  RESOLVER_NODE_ORACLE_PRICE_TAG,
} from "../types";
import {
  RESOLVER_NODE_ONCHAIN_TAG,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  OffchainResolverNode,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
  RecentlyReceived,
  RecentlyReceivedSchema,
  HealthFactor,
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { ConditionSchema } from "../../../src/automations/trigger-resolvers";

import {
  CONDITION_TO_BIGINT,
  HealthFactorResolver,
  LiFiPriceResolver,
  ReceivedRecentlyResolver,
  ResolverNode,
  ZeroExPriceResolver,
} from "./types";
import { CHAIN_ID_TO_BLOCK_TIME, getContractAddress } from "../..";
import {
  encodeOnchainBalanceResolverArgs,
  encodeOnchainGasPriceTriggerResolverArgs,
  encodeOnchainPriceTriggerResolverArgs,
} from "./onchain";
import {
  LifiPriceResolver as LiFiPriceResolverZodType,
  LifiPriceResolverSchema,
  PRIORITY_CHEAPEST,
} from "@fountain/web3-functions/web3-functions/automation-manager/lifi/types";
import { ZeroExPriceResolverArgs } from "@fountain/web3-functions/web3-functions/automation-manager/zero-ex/types";
import { Address } from "../../types/Address";
import { requireNotNullish } from "@fountain/common/src/Undefined";

const encodeOffchainLifiPriceTriggerResolverArgs = (
  resolverArgs: LiFiPriceResolver,
) => {
  const typeSafeArgs: LiFiPriceResolverZodType = {
    triggerPrice: resolverArgs.threshold.toString(),
    condition: Number(CONDITION_TO_BIGINT[resolverArgs.condition]) as
      | 0
      | 1
      | 2
      | 3,
    priceFetchingArgs: {
      fromChain: resolverArgs.fromChain.toString(),
      toChain: resolverArgs.toChain.toString(),
      fromToken: resolverArgs.inputToken,
      toToken: resolverArgs.outputToken,
      fromAddress: resolverArgs.fromAddress,
      toAddress: resolverArgs.toAddress,
      fromAmount: resolverArgs.amount.toString(),
      slippage: 0.0005, // TODO get this based on the task
      allowBridges: "all",
      allowExchanges: "all",
      order: PRIORITY_CHEAPEST,
    },
  };
  return JSON.stringify(typeSafeArgs);
};

const encodeOffchainReceivedRecentlyTriggerResolverArgs = (
  chainId: ChainId,
  resolverArgs: ReceivedRecentlyResolver,
) => {
  // seconds / blockTime
  const blockDiff =
    resolverArgs.sinceTimeInMs /
    1000 /
    requireNotNullish(CHAIN_ID_TO_BLOCK_TIME[chainId]);

  const typeSafeArgs: RecentlyReceived = {
    tokenAddress: resolverArgs.token,
    receiver: resolverArgs.receiver,
    amount: resolverArgs.amount.toString(),
    blockDiff: blockDiff,
  };

  return JSON.stringify(typeSafeArgs);
};

const encodeHealthFactorTriggerResolverArgs = ({
  resolverArgs,
  chainId,
  safeAddress,
}: {
  resolverArgs: HealthFactorResolver;
  chainId: ChainId;
  safeAddress: Address | undefined;
}) => {
  let protocolAddressFetcher;
  switch (resolverArgs.protocol) {
    case "aave_v3":
      protocolAddressFetcher = "aaveV3Pool";
      break;
    default:
      throw new Error(
        `Protocol address not found for chainId: ${chainId} and protocol: ${resolverArgs.protocol}`,
      );
  }
  const protocolAddress = getContractAddress(chainId, protocolAddressFetcher);

  if (!protocolAddress) {
    throw new Error(
      `Protocol address not found for chainId: ${chainId} and protocol: ${resolverArgs.protocol}`,
    );
  }
  const typeSafeArgs: Omit<HealthFactor, "target"> & {
    target: `0x${string}` | undefined;
  } = {
    lendingPoolAddress: protocolAddress,
    protocol: resolverArgs.protocol,
    target: safeAddress,
    healthFactor: resolverArgs.healthFactor.toString(),
    condition: Number(CONDITION_TO_BIGINT[resolverArgs.condition]) as
      | 0
      | 1
      | 2
      | 3,
  };
  return JSON.stringify(typeSafeArgs);
};

export const decodeOffChainLifiPriceTriggerResolverArgs = (
  resolverArgs: string,
): LiFiPriceResolver => {
  const { triggerPrice, condition, priceFetchingArgs } =
    LifiPriceResolverSchema.parse(JSON.parse(resolverArgs));

  return {
    threshold: BigInt(triggerPrice),
    condition: ConditionSchema.parse(BigInt(condition)),
    fromChain: ChainId.ofStringOrThrow(priceFetchingArgs.fromChain),
    toChain: ChainId.ofStringOrThrow(priceFetchingArgs.toChain),
    inputToken: Address.ofStringOrThrow(priceFetchingArgs.fromToken),
    outputToken: Address.ofStringOrThrow(priceFetchingArgs.toToken),
    fromAddress: Address.ofStringOrThrow(priceFetchingArgs.fromAddress),
    toAddress: Address.ofStringOrThrow(priceFetchingArgs.toAddress),
    amount: BigInt(priceFetchingArgs.fromAmount),
  };
};

// needs some extra juice here
export const decodeOffChainReceivedRecentlyTriggerResolverArgs = (
  resolverArgs: string,
): ReceivedRecentlyResolver => {
  const { tokenAddress, receiver, amount, blockDiff } =
    RecentlyReceivedSchema.parse(JSON.parse(resolverArgs));
  return {
    token: Address.ofStringOrThrow(tokenAddress),
    receiver: Address.ofStringOrThrow(receiver),
    amount: BigInt(amount),
    sinceTimeInMs: blockDiff * 1000,
  };
};

const encodeOffchainZeroExPriceTriggerResolverArgs = (
  resolverArgs: ZeroExPriceResolver,
) => {
  // modeled after ZeroExPriceResolverArgsSchema
  if (resolverArgs.outputDecimals === undefined) {
    throw new Error(
      "Output decimals are required for off-chain 0x price trigger resolver",
    );
  }
  const typeSafeArgs: ZeroExPriceResolverArgs = {
    triggerPrice: resolverArgs.threshold.toString(),
    condition: Number(CONDITION_TO_BIGINT[resolverArgs.condition]) as
      | 0
      | 1
      | 2
      | 3,
    outputDecimals: resolverArgs.outputDecimals,
    apiWrapperParams: {
      // @ts-expect-error wont list out all chainId types
      chainId: Number(resolverArgs.chainId),
      apiParams: {
        sellToken: resolverArgs.inputToken,
        buyToken: resolverArgs.outputToken,

        sellAmount: resolverArgs.amount.toString(),
      },
    },
  };
  return JSON.stringify(typeSafeArgs);
};

export const decodeOffChainZeroExPriceTriggerResolverArgs = (
  resolverArgs: string,
): ZeroExPriceResolver => {
  const { triggerPrice, condition, outputDecimals, apiWrapperParams } =
    JSON.parse(resolverArgs);

  return {
    threshold: BigInt(triggerPrice),
    outputDecimals,
    condition: ConditionSchema.parse(BigInt(condition)),
    chainId: apiWrapperParams.chainId,
    inputToken: apiWrapperParams.apiParams.sellToken,
    outputToken: apiWrapperParams.apiParams.buyToken,
    amount: BigInt(apiWrapperParams.apiParams.sellAmount),
  };
};
export const decodeOffChainHealthFactorTriggerResolverArgs = (
  resolverArgs: string,
): HealthFactorResolver => {
  const { healthFactor, condition, protocol } = JSON.parse(resolverArgs);

  return {
    healthFactor: Number(healthFactor),
    condition: ConditionSchema.parse(BigInt(condition)),
    protocol,
  };
};

export const encodeOffchainResolver = (
  chainId: ChainId,
  node: ResolverNode,
  safeAddress: Address | undefined,
): OffchainResolverNode => {
  switch (node.type) {
    case RESOLVER_NODE_OPERATOR_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT[node.logicType],
        operand: {
          resolver: RESOLVER_NODE_OPERATOR_TAG,
          resolverArgs: "",
        },
        childrenIndexes: node.childrenIndex,
      };
    case RESOLVER_NODE_BALANCE_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_ONCHAIN_TAG,
          resolverArgs: encodeOnchainBalanceResolverArgs(node.resolvers),
          triggerResolverAddress: getContractAddress(
            chainId,
            "balanceTriggerResolver",
          ),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_GAS_PRICE_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_ONCHAIN_TAG,
          resolverArgs: encodeOnchainGasPriceTriggerResolverArgs(
            node.maxGasPrice,
          ),
          triggerResolverAddress: getContractAddress(
            chainId,
            "gasPriceTriggerResolver",
          ),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_HEALTH_FACTOR_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_HEALTH_FACTOR_TAG,
          resolverArgs: encodeHealthFactorTriggerResolverArgs({
            chainId,
            resolverArgs: node.resolver,
            safeAddress,
          }),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_RECEIVED_RECENTLY_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
          resolverArgs: encodeOffchainReceivedRecentlyTriggerResolverArgs(
            chainId,
            node.resolver,
          ),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_ORACLE_PRICE_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_ONCHAIN_TAG,
          resolverArgs: encodeOnchainPriceTriggerResolverArgs(node.resolvers),
          triggerResolverAddress: getContractAddress(
            chainId,
            "priceTriggerResolver",
          ),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_LIFI_PRICE_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_LIFI_PRICE_TAG,
          resolverArgs: encodeOffchainLifiPriceTriggerResolverArgs(
            node.resolver,
          ),
        },
        childrenIndexes: [],
      };
    case RESOLVER_NODE_ZERO_EX_PRICE_TAG:
      return {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: RESOLVER_NODE_ZERO_EX_PRICE_TAG,
          resolverArgs: encodeOffchainZeroExPriceTriggerResolverArgs(
            node.resolver,
          ),
        },
        childrenIndexes: [],
      };
    default:
      throw new Error(
        `Resolver not supported for off-chain automations: ${node}`,
      );
  }
};
