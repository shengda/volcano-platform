import { z } from "zod";
import { Address } from "../../types/Address";

import {
  LogicType,
  RESOLVER_NODE_OPERATOR_TAG,
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_GAS_PRICE_TAG,
  RESOLVER_NODE_ORACLE_PRICE_TAG,
} from "../types";
import { ChainId } from "../../types/ChainId";
import {
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";

// Mapped to enum Condition in automations/BalanceTriggerResolver.sol
const LESS_THAN = 0n;
const LESS_THAN_OR_EQUAL = 1n;
const GREATER_THAN = 2n;
const GREATER_THAN_OR_EQUAL = 3n;

export const CONDITIONS = [
  "LessThan",
  "LessThanOrEqual",
  "GreaterThan",
  "GreaterThanOrEqual",
] as const;
export type Condition = (typeof CONDITIONS)[number];

export const ConditionSchema = z
  .union([
    z.literal(LESS_THAN),
    z.literal(LESS_THAN_OR_EQUAL),
    z.literal(GREATER_THAN),
    z.literal(GREATER_THAN_OR_EQUAL),
  ])
  .transform<Condition>((value) => {
    switch (value) {
      case LESS_THAN:
        return "LessThan";
      case LESS_THAN_OR_EQUAL:
        return "LessThanOrEqual";
      case GREATER_THAN:
        return "GreaterThan";
      case GREATER_THAN_OR_EQUAL:
        return "GreaterThanOrEqual";
    }
  });
export const CONDITION_TO_BIGINT: Record<Condition, bigint> = {
  LessThan: LESS_THAN,
  LessThanOrEqual: LESS_THAN_OR_EQUAL,
  GreaterThan: GREATER_THAN,
  GreaterThanOrEqual: GREATER_THAN_OR_EQUAL,
};

// Mapped to struct BalanceResolver in automations/BalanceTrigger.sol
export type BalanceResolver = {
  target: Address;
  token: Address;
  threshold: bigint;
  condition: Condition;
};
export const BalanceResolverSchema = z.tuple([
  Address.schema,
  z.string(),
  z.bigint(),
  ConditionSchema,
]);

export type PriceResolver = {
  inputToken: Address;
  outputToken: Address;
  condition: Condition;
  threshold: bigint;
};

export type LiFiPriceResolver = PriceResolver & {
  amount: bigint;
  fromChain: ChainId;
  toChain: ChainId;
  fromAddress: Address;
  toAddress: Address;
};
export type ZeroExPriceResolver = PriceResolver & {
  chainId: ChainId;
  outputDecimals: number; // needs to track decimals for the output token, so we can adjust the threshold post haste
  amount: bigint; // needs to track an amount to trade because prices vary based on how big of a trade you are making
};

export type OraclePriceResolver = PriceResolver & {
  oracle: Address;
  additionalArgs: `0x${string}`;
};

export type SupportedCollateralManagerProtocols = "aave_v3";
export type HealthFactorResolver = {
  healthFactor: number;
  condition: Condition;
  protocol: SupportedCollateralManagerProtocols;
};

export type ReceivedRecentlyResolver = {
  token: Address;
  receiver: Address;
  amount: bigint;
  sinceTimeInMs: number;
};

// Types for both on-chain and off-chain resolvers
export type ResolverNode =
  | OperatorNode
  | BalanceResolverNode
  | GasPriceResolverNode
  | OraclePriceResolverNode
  | ZeroExPriceResolverNode
  | LiFiPriceResolverNode
  | ReceivedRecentlyResolverNode
  | HealthFactorResolverNode;
export type OperatorNode = {
  type: typeof RESOLVER_NODE_OPERATOR_TAG;
  logicType: LogicType;
  childrenIndex: number[];
};
export type BalanceResolverNode = {
  type: typeof RESOLVER_NODE_BALANCE_TAG;
  resolvers: BalanceResolver[];
};

export type GasPriceResolverNode = {
  type: typeof RESOLVER_NODE_GAS_PRICE_TAG;
  maxGasPrice: bigint;
};

export type OraclePriceResolverNode = {
  type: typeof RESOLVER_NODE_ORACLE_PRICE_TAG;
  resolvers: OraclePriceResolver[];
};

export type HealthFactorResolverNode = {
  type: typeof RESOLVER_NODE_HEALTH_FACTOR_TAG;
  resolver: HealthFactorResolver;
};

export type ReceivedRecentlyResolverNode = {
  type: typeof RESOLVER_NODE_RECEIVED_RECENTLY_TAG;
  resolver: ReceivedRecentlyResolver;
};

export type ZeroExPriceResolverNode = {
  type: typeof RESOLVER_NODE_ZERO_EX_PRICE_TAG;
  resolver: ZeroExPriceResolver;
};
export type LiFiPriceResolverNode = {
  type: typeof RESOLVER_NODE_LIFI_PRICE_TAG;
  resolver: LiFiPriceResolver;
};
