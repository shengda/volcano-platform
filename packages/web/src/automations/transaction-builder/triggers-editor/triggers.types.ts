import { AddressType } from "../../../utils/addresses";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import {
  BalanceResolver,
  Condition,
  HealthFactorResolver,
  LiFiPriceResolver,
  LogicType,
  OraclePriceResolver,
  ReceivedRecentlyResolver,
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_GAS_PRICE_TAG,
  RESOLVER_NODE_OPERATOR_TAG,
  RESOLVER_NODE_ORACLE_PRICE_TAG,
  ZeroExPriceResolver,
} from "@fountain/protocol-sdk/src/automations";
import {
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";

export type AugmentedBalanceResolver = Omit<
  BalanceResolver,
  "token" | "target"
> & {
  target: AddressType;
  token: TokenBasicInfo;
};

export type BalanceResolverUINode = {
  type: typeof RESOLVER_NODE_BALANCE_TAG;
  resolver: AugmentedBalanceResolver | null;
};

export type OperatorResolverUINode = {
  type: typeof RESOLVER_NODE_OPERATOR_TAG;
  logicType: LogicType;
  children: TriggersEditorUINode[];
};

export type GasResolver = {
  amount: bigint;
};
export type GasResolverUINode = {
  type: typeof RESOLVER_NODE_GAS_PRICE_TAG;
  resolver: GasResolver | null;
};

export type OraclePriceResolverUINode = {
  type: typeof RESOLVER_NODE_ORACLE_PRICE_TAG;
  resolver: OraclePriceResolver | null;
};

export type ZeroExPriceResolverUINode = {
  type: typeof RESOLVER_NODE_ZERO_EX_PRICE_TAG;
  resolver: ZeroExPriceResolver | null;
};
export type LiFiPriceResolverUINode = {
  type: typeof RESOLVER_NODE_LIFI_PRICE_TAG;
  resolver: LiFiPriceResolver | null;
};
export type HealthFactorResolverUINode = {
  type: typeof RESOLVER_NODE_HEALTH_FACTOR_TAG;
  resolver: HealthFactorResolver | null;
};

export type AugmentedReceivedRecentlyResolver = Omit<
  ReceivedRecentlyResolver,
  "token" | "receiver"
> & {
  token: TokenBasicInfo;
  receiver: AddressType;
};

export type ReceivedRecentlyResolverUINode = {
  type: typeof RESOLVER_NODE_RECEIVED_RECENTLY_TAG;
  resolver: AugmentedReceivedRecentlyResolver | null;
};

export type TriggersEditorUINode = (
  | BalanceResolverUINode
  | OperatorResolverUINode
  | GasResolverUINode
  | ZeroExPriceResolverUINode
  | OraclePriceResolverUINode
  | LiFiPriceResolverUINode
  | HealthFactorResolverUINode
  | ReceivedRecentlyResolverUINode
) & {
  id: string;
};

export type SupportedTriggerType =
  | "balance"
  | "oracle_price"
  | "lifi_price"
  | "zero_ex_price"
  | "health_factor"
  | "received_recently"
  | "gas_price";

export const triggerConditions: Record<
  Condition,
  { message: string; sign: string }
> = {
  GreaterThan: {
    message: "Greater Than",
    sign: ">",
  },
  GreaterThanOrEqual: {
    message: "Greater Than or Equal To",
    sign: ">=",
  },
  LessThan: {
    message: "Less Than",
    sign: "<",
  },
  LessThanOrEqual: {
    message: "Less Than or Equal To",
    sign: "<=",
  },
};
